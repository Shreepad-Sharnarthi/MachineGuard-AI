"""MachineGuard Phase 1: honest ML evaluation on NASA C-MAPSS FD001.

Methodology (no leakage):
- Split train_FD001 BY ENGINE: 80 train engines / 20 validation engines (seed 42).
  Rows from one engine never appear on both sides.
- Scaler + near-constant sensor dropping fit on train engines only.
- RUL target = max_cycle - cycle, capped at 125 cycles (standard piecewise cap).
  Models: mean baseline, RandomForest, HistGradientBoosting. Selected on
  validation RMSE, then evaluated once on official test_FD001 last cycle of
  each of the 100 test engines vs RUL_FD001.txt.
- Anomaly: IsolationForest trained ONLY on healthy rows (RUL > 50) of train
  engines. Threshold = 5th percentile of decision scores on that same healthy
  training data (fixed before seeing validation). Evaluated on validation
  engines: positive = RUL <= 30, negative = RUL > 50, grey zone 31-50 excluded.

Outputs: ml/metrics.json + ml/charts/*.svg (SVG = text, committable).
The live API simulator demo is NOT changed by this script; the trained
C-MAPSS model is not wired into the API yet (Phase 3).

Usage:
    python ml/download_data.py
    python ml/phase1_cmapss.py
"""
import hashlib
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cmapss import (  # noqa: E402
    COLUMNS, FEATURE_COLUMNS, RUL_CAP, anomaly_labels, compute_rul,
    load_cmapss, nasa_score, near_constant_columns, split_units,
)

SEED = 42
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")


def sha256(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def rmse(y, p):
    return float(np.sqrt(np.mean((np.asarray(y) - np.asarray(p)) ** 2)))


def mae(y, p):
    return float(np.mean(np.abs(np.asarray(y) - np.asarray(p))))


def main():
    from sklearn.ensemble import HistGradientBoostingRegressor, IsolationForest, RandomForestRegressor
    from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
    from sklearn.preprocessing import StandardScaler

    paths = {n: os.path.join(DATA, n) for n in
             ("train_FD001.txt", "test_FD001.txt", "RUL_FD001.txt")}
    for p in paths.values():
        if not os.path.exists(p):
            raise SystemExit(f"Missing {p} — run: python ml/download_data.py")

    train = load_cmapss(paths["train_FD001.txt"])
    test = load_cmapss(paths["test_FD001.txt"])
    test_rul_true = np.loadtxt(paths["RUL_FD001.txt"], dtype=float)

    rul_uncapped, rul = compute_rul(train)
    train_units, val_units = split_units(train[:, 0], 0.2, SEED)
    is_train = np.isin(train[:, 0], train_units)
    is_val = np.isin(train[:, 0], val_units)

    # --- feature selection + scaler: train engines only ---
    X_all = train[:, 2:]
    dropped = near_constant_columns(X_all[is_train], FEATURE_COLUMNS)
    keep = [i for i, n in enumerate(FEATURE_COLUMNS) if n not in dropped]
    kept_names = [FEATURE_COLUMNS[i] for i in keep]
    scaler = StandardScaler().fit(X_all[is_train][:, keep])
    X = scaler.transform(X_all[:, keep])
    X_test = scaler.transform(test[:, 2:][:, keep])

    # --- EDA summary ---
    cycles_per_engine = [int((train[:, 0] == u).sum()) for u in np.unique(train[:, 0])]
    corr = {}
    for i, name in enumerate(kept_names):
        corr[name] = round(float(np.corrcoef(X_all[:, keep][:, i], rul_uncapped)[0, 1]), 3)
    top_corr = dict(sorted(corr.items(), key=lambda kv: -abs(kv[1]))[:6])

    # --- RUL regression ---
    models = {
        "mean_baseline": None,
        "random_forest": RandomForestRegressor(
            n_estimators=300, min_samples_leaf=5, n_jobs=-1, random_state=SEED),
        "hist_gradient_boosting": HistGradientBoostingRegressor(
            max_iter=300, learning_rate=0.05, max_depth=None,
            min_samples_leaf=20, random_state=SEED),
    }
    rul_results = {}
    fitted = {}
    for name, model in models.items():
        if model is None:
            pred_val = np.full(is_val.sum(), rul[is_train].mean())
        else:
            model.fit(X[is_train], rul[is_train])
            fitted[name] = model
            pred_val = np.clip(model.predict(X[is_val]), 0, RUL_CAP)
        rul_results[name] = {
            "validation_rmse_cycles": round(rmse(rul[is_val], pred_val), 3),
            "validation_mae_cycles": round(mae(rul[is_val], pred_val), 3),
        }
    best_name = min((n for n in rul_results if n != "mean_baseline"),
                    key=lambda n: rul_results[n]["validation_rmse_cycles"])
    best = fitted[best_name]

    # Official test: last observed cycle of each test engine vs RUL_FD001.
    last_idx = []
    for u in sorted(np.unique(test[:, 0]).astype(int)):
        rows = np.where(test[:, 0] == u)[0]
        last_idx.append(rows[np.argmax(test[rows, 1])])
    pred_test = np.clip(best.predict(X_test[last_idx]), 0, RUL_CAP)
    capped_true = np.minimum(test_rul_true, RUL_CAP)
    official = {
        "model": best_name,
        "engines": int(len(last_idx)),
        "rmse_cycles_vs_capped_rul": round(rmse(capped_true, pred_test), 3),
        "mae_cycles_vs_capped_rul": round(mae(capped_true, pred_test), 3),
        "rmse_cycles_vs_uncapped_rul": round(rmse(test_rul_true, pred_test), 3),
        "mae_cycles_vs_uncapped_rul": round(mae(test_rul_true, pred_test), 3),
        "nasa_score_vs_uncapped_rul": round(nasa_score(test_rul_true, pred_test), 2),
    }

    # --- Anomaly detection: Isolation Forest on healthy rows only ---
    labels = anomaly_labels(rul_uncapped)
    healthy_train = is_train & (labels == 0)
    iso = IsolationForest(n_estimators=200, contamination=0.05, random_state=SEED)
    iso.fit(X[healthy_train])
    threshold = float(np.percentile(iso.decision_function(X[healthy_train]), 5))

    val_mask = is_val & (labels >= 0)
    val_scores = iso.decision_function(X[val_mask])
    y_true = labels[val_mask]
    y_pred = (val_scores < threshold).astype(int)
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="binary", zero_division=0)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    anomaly = {
        "model": "IsolationForest(n_estimators=200, contamination=0.05)",
        "trained_on": "healthy rows only (RUL>50) of 80 train engines",
        "healthy_training_rows": int(healthy_train.sum()),
        "threshold": "5th percentile of decision_function on healthy training rows",
        "threshold_value": round(threshold, 6),
        "validation_rows_evaluated": int(val_mask.sum()),
        "validation_positive_near_failure_rul_le_30": int((y_true == 1).sum()),
        "validation_negative_healthy_rul_gt_50": int((y_true == 0).sum()),
        "grey_zone_excluded_rul_31_50": int((is_val & (labels == -1)).sum()),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1": round(float(f1), 4),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
    }

    metrics = {
        "dataset": "NASA C-MAPSS FD001 (Turbofan Engine Degradation Simulation)",
        "source": "NASA PCoE repository; files via HF mirror Fer2545/NASA-C-MAPSS-Turbofan-Engine (official S3 link returned 403 on 2026-12-26)",
        "citation": "A. Saxena and K. Goebel (2008), Turbofan Engine Degradation Simulation Data Set, NASA Prognostics Data Repository, NASA Ames.",
        "file_sha256": {n: sha256(p) for n, p in paths.items()},
        "seed": SEED,
        "eda": {
            "train_rows": int(len(train)),
            "train_engines": int(len(np.unique(train[:, 0]))),
            "test_rows": int(len(test)),
            "test_engines": int(len(np.unique(test[:, 0]))),
            "cycles_per_train_engine_min": min(cycles_per_engine),
            "cycles_per_train_engine_median": float(np.median(cycles_per_engine)),
            "cycles_per_train_engine_max": max(cycles_per_engine),
            "dropped_near_constant_features": dropped,
            "features_used": kept_names,
            "top_sensor_correlation_with_rul": top_corr,
        },
        "split": {
            "method": "by engine (unit), never by row",
            "train_engines": train_units,
            "validation_engines": val_units,
            "train_rows": int(is_train.sum()),
            "validation_rows": int(is_val.sum()),
        },
        "rul": {
            "target": f"max_cycle - cycle, capped at {RUL_CAP}",
            "validation_per_cycle": rul_results,
            "official_test_last_cycle": official,
        },
        "anomaly": anomaly,
        "limitations": [
            "C-MAPSS is a physics simulation, not field data from real engines.",
            "FD001 = single operating condition, single fault mode (HPC degradation); results will not transfer directly to FD002/FD004 multi-condition data.",
            "Anomaly labels are a transparent proxy (RUL<=30), not ground-truth fault labels.",
            "No rolling/lag features yet (Phase 2); single-cycle snapshot features only.",
            "Live API still uses simulator + heuristic RUL; C-MAPSS model not wired in yet (Phase 3).",
        ],
    }

    with open(os.path.join(HERE, "metrics.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)
    make_charts(train, rul_uncapped, kept_names, keep, capped_true, pred_test,
                val_scores, y_true, threshold)
    print(json.dumps({"rul_validation": rul_results, "official_test": official,
                      "anomaly": anomaly, "dropped": dropped,
                      "top_corr": top_corr}, indent=2))


def make_charts(train, rul_uncapped, kept_names, keep, capped_true, pred_test,
                val_scores, y_true, threshold):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out = os.path.join(HERE, "charts")
    os.makedirs(out, exist_ok=True)

    # 1. Sensor degradation: mean normalised sensor value by RUL bin
    fig, ax = plt.subplots(figsize=(7, 4))
    bins = [(100, 999), (75, 100), (50, 75), (30, 50), (15, 30), (0, 15)]
    labels = [">100", "75-100", "50-75", "30-50", "15-30", "0-15"]
    for name in kept_names[:0] + [n for n in ("s2", "s3", "s4", "s11", "s13") if n in kept_names]:
        col = train[:, 2 + FEATURE_COLUMNS.index(name)]
        z = (col - col.mean()) / col.std()
        means = [z[(rul_uncapped > lo) & (rul_uncapped <= hi)].mean() if hi < 999
                 else z[rul_uncapped > lo].mean() for lo, hi in bins]
        ax.plot(labels, means, marker="o", label=name)
    ax.set_xlabel("Remaining useful life (cycles)")
    ax.set_ylabel("Mean sensor value (z-score)")
    ax.set_title("C-MAPSS FD001 sensor degradation as failure approaches")
    ax.legend(ncol=5, fontsize=8)
    ax.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(os.path.join(out, "sensor_degradation.svg"))
    plt.close(fig)

    # 2. RUL predicted vs actual (official test, capped)
    fig, ax = plt.subplots(figsize=(5.5, 5))
    ax.scatter(capped_true, pred_test, s=28, alpha=0.75)
    ax.plot([0, RUL_CAP], [0, RUL_CAP], "r--", label="perfect")
    ax.set_xlabel("True RUL (cycles, capped at 125)")
    ax.set_ylabel("Predicted RUL (cycles)")
    ax.set_title("Official test FD001: RUL predicted vs actual (100 engines)")
    ax.legend()
    ax.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(os.path.join(out, "rul_pred_vs_actual.svg"))
    plt.close(fig)

    # 3. Anomaly score distribution on validation engines
    fig, ax = plt.subplots(figsize=(7, 4))
    ax.hist(val_scores[y_true == 0], bins=40, alpha=0.65, label="healthy (RUL>50)")
    ax.hist(val_scores[y_true == 1], bins=40, alpha=0.65, label="near failure (RUL<=30)")
    ax.axvline(threshold, color="red", linestyle="--", label="threshold (healthy 5th pct)")
    ax.set_xlabel("Isolation Forest decision_function score (lower = more anomalous)")
    ax.set_ylabel("Validation rows")
    ax.set_title("Anomaly scores on held-out validation engines")
    ax.legend(fontsize=8)
    ax.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(os.path.join(out, "anomaly_scores.svg"))
    plt.close(fig)


if __name__ == "__main__":
    main()
