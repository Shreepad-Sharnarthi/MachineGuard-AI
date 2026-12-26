"""Serve the Phase 2 NASA C-MAPSS model from FastAPI.

Honesty boundary: this model consumes C-MAPSS turbofan history
(3 operational settings + 21 sensors over many cycles). It is NOT
applied to the 4-sensor simulator machines on the dashboard; the two
are separate demos sharing one API.

Lifecycle: the trained artifact is binary and cannot be committed, so
the service trains reproducibly on startup (background thread):
download FD001 files from the documented mirror with SHA-256
verification -> build the exact Phase 2 feature set (212 causal
rolling/lag/trend/EWMA features) -> train the exact Phase 2 chosen
configs -> cache artifact to disk. Later restarts load the cache.
Health/simulator endpoints never block on this; ML predict returns
503 with status until the model is ready.

Serving retrain note: Phase 2 validation metrics came from models
trained on 80 engines; the official-test RUL model was retrained on
all 100 engines. The serving model follows the final-model recipe:
scaler + RUL + anomaly all fit on all 100 run-to-failure engines
(anomaly on healthy RUL>50 rows, 1st-percentile threshold). Same
configs/features as Phase 2, so the committed metrics describe this
recipe; they are not re-measured on the serving instance.
"""
from __future__ import annotations

import hashlib
import logging
import os
import threading
import time
import urllib.request
from datetime import datetime, timezone

import numpy as np

logger = logging.getLogger(__name__)

MODEL_VERSION = "cmapss-fd001-phase2-v1"
RUL_CAP = 125
COLUMNS = ["unit", "cycle", "setting_1", "setting_2", "setting_3"] + [
    f"s{i}" for i in range(1, 22)
]
FEATURE_COLUMNS = COLUMNS[2:]
RUL_PARAMS = dict(max_iter=350, learning_rate=0.03, max_leaf_nodes=15,
                  min_samples_leaf=20, random_state=42)
ANOMALY_PARAMS = dict(n_estimators=150, contamination=0.01, random_state=42)
ANOMALY_THRESHOLD_PERCENTILE = 1.0

# Committed Phase 2 metrics (ml/metrics.json) for this exact recipe.
METRICS = {
    "dataset": "NASA C-MAPSS FD001",
    "rul_official_test_rmse_cycles": 14.974,
    "rul_official_test_mae_cycles": 11.287,
    "rul_nasa_score": 425.05,
    "anomaly_validation_precision": 0.9568,
    "anomaly_validation_recall": 0.929,
    "anomaly_validation_f1": 0.9427,
    "source": "ml/metrics.json (Phase 2, engine-level splits)",
}

_FILES = {  # name -> (rows, sha256) verified before training
    "train_FD001.txt": (20631, "963b5e22825b34d8b21c69e1aeb4af3e647050eb672ee8834ba4b5d91d2de0f8"),
    "test_FD001.txt": (13096, "3cda7109ce17bafb5443f2ac926cfcf88154b941b8c4cf95eb55d1ddd6f52851"),
    "RUL_FD001.txt": (100, "a19c8ec94931949d0485bdc35118206e9c81c4547b422efb9cf86f4ceddbceca"),
}
_MIRROR = ("https://huggingface.co/datasets/Fer2545/NASA-C-MAPSS-Turbofan-Engine"
           "/resolve/main/data/{name}")


def _cache_dir() -> str:
    return os.environ.get("MODEL_CACHE_DIR", "/tmp/machineguard-model")


class CmapssModelManager:
    """Thread-safe lazy trainer/loader for the C-MAPSS models."""

    def __init__(self):
        self._lock = threading.Lock()
        self.status = "not_started"  # not_started|training|ready|unavailable
        self.error = None
        self.trained_at = None
        self.training_seconds = None
        self._bundle = None
        self._thread = None

    # -- lifecycle -----------------------------------------------------
    def ensure_started(self):
        with self._lock:
            if self.status in ("training", "ready"):
                return
            self.status = "training"
            self.error = None
            self._thread = threading.Thread(target=self._train_guarded,
                                            name="cmapss-train", daemon=True)
            self._thread.start()

    def _train_guarded(self):
        started = time.time()
        try:
            bundle = self._load_cached() or self._train()
            with self._lock:
                self._bundle = bundle
                self.status = "ready"
                self.trained_at = bundle.get("trained_at")
                self.training_seconds = round(time.time() - started, 1)
            logger.info("C-MAPSS model ready in %.1fs", time.time() - started)
        except Exception as exc:  # never take the API down with the model
            logger.exception("C-MAPSS model training failed")
            with self._lock:
                self.status = "unavailable"
                self.error = f"{type(exc).__name__}: {exc}"

    def _artifact_path(self):
        return os.path.join(_cache_dir(), f"{MODEL_VERSION}.joblib")

    def _load_cached(self):
        path = self._artifact_path()
        if not os.path.exists(path):
            return None
        import joblib
        bundle = joblib.load(path)
        if bundle.get("model_version") != MODEL_VERSION:
            return None
        logger.info("Loaded cached C-MAPSS artifact %s", path)
        return bundle

    def _download(self, name, dest):
        if os.path.exists(dest):
            raw = open(dest, "rb").read()
            if hashlib.sha256(raw).hexdigest() == _FILES[name][1]:
                return
        url = _MIRROR.format(name=name)
        logger.info("Downloading %s", url)
        with urllib.request.urlopen(url, timeout=120) as resp:
            raw = resp.read()
        rows = raw.decode().strip().splitlines()
        expected_rows, expected_sha = _FILES[name]
        if len(rows) != expected_rows:
            raise ValueError(f"{name}: expected {expected_rows} rows, got {len(rows)}")
        if hashlib.sha256(raw).hexdigest() != expected_sha:
            raise ValueError(f"{name}: SHA-256 mismatch, refusing to train")
        with open(dest, "wb") as fh:
            fh.write(raw)

    def _train(self):
        import pandas as pd
        from sklearn.ensemble import HistGradientBoostingRegressor, IsolationForest
        from sklearn.preprocessing import StandardScaler

        from app.ml.features import build_features

        data_dir = os.path.join(_cache_dir(), "data")
        os.makedirs(data_dir, exist_ok=True)
        paths = {}
        for name in _FILES:
            paths[name] = os.path.join(data_dir, name)
            self._download(name, paths[name])

        train = np.loadtxt(paths["train_FD001.txt"], dtype=float)
        test = np.loadtxt(paths["test_FD001.txt"], dtype=float)
        test_rul = np.loadtxt(paths["RUL_FD001.txt"], dtype=float)

        units, cycles = train[:, 0].astype(int), train[:, 1]
        max_cycle = {u: cycles[units == u].max() for u in np.unique(units)}
        rul_uncapped = np.array([max_cycle[u] - c for u, c in zip(units, cycles)])
        rul = np.minimum(rul_uncapped, RUL_CAP)

        dropped = [n for n, std in zip(FEATURE_COLUMNS, train[:, 2:].std(axis=0))
                   if std <= 1e-6]
        base_cols = [n for n in FEATURE_COLUMNS if n not in dropped]
        sensor_cols = [n for n in base_cols if n[0] == "s" and n[1:].isdigit()]

        train_df = pd.DataFrame(train, columns=COLUMNS)
        Xdf, feature_names = build_features(train_df, base_cols, sensor_cols, "full")
        order = np.lexsort((train[:, 1], train[:, 0]))
        rul_s, rul_unc_s = rul[order], rul_uncapped[order]
        scaler = StandardScaler().fit(Xdf[feature_names].values)
        X = scaler.transform(Xdf[feature_names].values)

        rul_model = HistGradientBoostingRegressor(**RUL_PARAMS).fit(X, rul_s)
        healthy = rul_unc_s > 50
        anomaly_model = IsolationForest(**ANOMALY_PARAMS).fit(X[healthy])
        threshold = float(np.percentile(
            anomaly_model.decision_function(X[healthy]),
            ANOMALY_THRESHOLD_PERCENTILE))

        # Demo sample: official-test engine whose true RUL is closest to
        # 30 cycles (near failure, interesting prediction), full history.
        sample_unit = int(np.argmin(np.abs(test_rul - 30))) + 1
        sample_rows = test[test[:, 0] == sample_unit]
        sample = {
            "engine_id": f"cmapss-test-{sample_unit}",
            "source": "NASA C-MAPSS FD001 official test set",
            "true_rul_cycles": float(test_rul[sample_unit - 1]),
            "history": [
                {COLUMNS[i]: (int(v) if COLUMNS[i] in ("unit", "cycle")
                              else round(float(v), 6))
                 for i, v in enumerate(row)}
                for row in sample_rows
            ],
        }

        bundle = {
            "model_version": MODEL_VERSION,
            "rul_model": rul_model,
            "anomaly_model": anomaly_model,
            "anomaly_threshold": threshold,
            "scaler": scaler,
            "feature_names": feature_names,
            "base_cols": base_cols,
            "sensor_cols": sensor_cols,
            "sample": sample,
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "training_engines": int(len(np.unique(units))),
            "training_rows": int(len(train)),
        }
        try:
            import joblib
            os.makedirs(_cache_dir(), exist_ok=True)
            joblib.dump(bundle, self._artifact_path())
        except Exception:
            logger.exception("Could not cache model artifact (non-fatal)")
        return bundle

    # -- inference -----------------------------------------------------
    @property
    def ready(self):
        return self.status == "ready" and self._bundle is not None

    def info(self):
        bundle = self._bundle or {}
        return {
            "model_version": MODEL_VERSION,
            "status": self.status,
            "error": self.error,
            "dataset": "NASA C-MAPSS FD001 (turbofan, 21 sensors + 3 settings)",
            "note": ("Trained C-MAPSS model. Separate from the 4-sensor "
                     "simulator demo; not applied to simulator machines."),
            "rul_model": f"HistGradientBoostingRegressor({RUL_PARAMS})",
            "anomaly_model": (f"IsolationForest({ANOMALY_PARAMS}), "
                              f"threshold={ANOMALY_THRESHOLD_PERCENTILE}th pct "
                              "of healthy training scores"),
            "n_features": len(bundle.get("feature_names", [])) or 212,
            "training_engines": bundle.get("training_engines"),
            "training_rows": bundle.get("training_rows"),
            "trained_at": self.trained_at,
            "training_seconds": self.training_seconds,
            "metrics": METRICS,
        }

    def sample_engine(self):
        if not self.ready:
            return None
        return self._bundle["sample"]

    def predict(self, history):
        """history: list of dicts with cycle, setting_1..3, s1..s21."""
        import pandas as pd

        from app.ml.features import build_features

        bundle = self._bundle
        rows = []
        for i, rec in enumerate(history):
            row = {"unit": 1, "cycle": rec.get("cycle", i + 1)}
            for col in FEATURE_COLUMNS:
                row[col] = float(rec[col])
            rows.append(row)
        df = pd.DataFrame(rows, columns=COLUMNS)
        Xdf, _ = build_features(df, bundle["base_cols"],
                                bundle["sensor_cols"], "full")
        X = bundle["scaler"].transform(Xdf[bundle["feature_names"]].values)
        last = X[-1:]
        rul_pred = float(np.clip(bundle["rul_model"].predict(last)[0], 0, RUL_CAP))
        score = float(bundle["anomaly_model"].decision_function(last)[0])
        return {
            "predicted_rul_cycles": round(rul_pred, 1),
            "rul_cap_cycles": RUL_CAP,
            "is_anomaly": bool(score < bundle["anomaly_threshold"]),
            "anomaly_score": round(score, 4),
            "anomaly_threshold": round(bundle["anomaly_threshold"], 4),
            "cycles_used": len(history),
            "n_features": len(bundle["feature_names"]),
            "model_version": MODEL_VERSION,
        }


manager = CmapssModelManager()
