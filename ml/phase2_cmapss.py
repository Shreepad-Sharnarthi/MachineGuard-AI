"""MachineGuard Phase 2: rolling/lag/trend features + tuning (NASA C-MAPSS FD001).

Builds on Phase 1 (ml/phase1_cmapss.py) with the SAME engine split (seed 42,
80 train / 20 validation engines) so numbers are directly comparable.

Methodology (no leakage):
- Features (ml/features.py): trailing rolling mean/std (5/10/20), lags
  (1/5/10), trend deltas (5/10/20), EWMA — per engine, causal only.
  Operational settings stay snapshot-only; sensors get engineered features.
- Ablation on validation engines: snapshot (Phase 1) vs +rolling vs full,
  same model configs as Phase 1, for both RUL and anomaly tasks.
- Tuning uses 3-fold GroupKFold BY ENGINE inside the 80 train engines only.
  Validation engines are never used for tuning; the official test FD001 is
  touched once, for the final chosen RUL model.
- Final RUL model: chosen config retrained on train+validation engines
  (all 100 run-to-failure engines) before the official-test evaluation.
  Validation metrics reported are from the pre-retrain (train-only) model.
- Anomaly: IsolationForest trained on healthy rows only, as in Phase 1;
  contamination/threshold-percentile tuned by the same engine GroupKFold.
- Scaler fit on train engines only throughout (for the final retrain, on
  all 100 engines). Model artifact saved locally to ml/artifacts/
  (gitignored; binary — training code + metrics are what get committed).

Usage:
    python ml/download_data.py
    python ml/phase2_cmapss.py
"""
import hashlib
import json
import os
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cmapss import (  # noqa: E402
    COLUMNS, FEATURE_COLUMNS, RUL_CAP, anomaly_labels, compute_rul,
    load_cmapss, nasa_score, near_constant_columns, split_units,
)
from features import build_features  # noqa: E402

SEED = 42
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")

PHASE1_HGB = dict(max_iter=300, learning_rate=0.05, max_depth=None,
                  min_samples_leaf=20, random_state=SEED)
PHASE1_ISO = dict(n_estimators=150, contamination=0.05, random_state=SEED)


def rmse(y, p):
    return float(np.sqrt(np.mean((np.asarray(y) - np.asarray(p)) ** 2)))


def mae(y, p):
    return float(np.mean(np.abs(np.asarray(y) - np.asarray(p))))


def anomaly_metrics(y_true, y_pred):
    from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="binary", zero_division=0)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    return {
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1": round(float(f1), 4),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp),
                             "fn": int(fn), "tp": int(tp)},
    }


def main():
    from sklearn.ensemble import (
        HistGradientBoostingRegressor, IsolationForest, RandomForestRegressor)
    from sklearn.model_selection import GroupKFold
    from sklearn.preprocessing import StandardScaler

    started = time.time()
    paths = {n: os.path.join(DATA, n) for n in
             ("train_FD001.txt", "test_FD001.txt", "RUL_FD001.txt")}
    for p in paths.values():
        if not os.path.exists(p):
            raise SystemExit(f"Missing {p} — run: python ml/download_data.py")

    train = load_cmapss(paths["train_FD001.txt"])
    test = load_cmapss(paths["test_FD001.txt"])
    test_rul_true = np.loadtxt(paths["RUL_FD001.txt"], dtype=float)
    rul_uncapped, rul = compute_rul(train)
    labels = anomaly_labels(rul_uncapped)
    train_units, val_units = split_units(train[:, 0], 0.2, SEED)
    is_train = np.isin(train[:, 0], train_units)
    is_val = np.isin(train[:, 0], val_units)

    dropped = near_constant_columns(train[is_train][:, 2:], FEATURE_COLUMNS)
    base_cols = [n for n in FEATURE_COLUMNS if n not in dropped]
    sensor_cols = [n for n in base_cols if n[0] == "s" and n[1:].isdigit()]
    train_df = pd.DataFrame(train, columns=COLUMNS)
    test_df = pd.DataFrame(test, columns=COLUMNS)

    # Feature matrices per ablation set. Rows come back sorted by
    # (unit, cycle) — the raw files already are, but align targets through
    # the same sort to be safe.
    order = np.lexsort((train[:, 1], train[:, 0]))
    rul_s, labels_s = rul[order], labels[order]
    is_train_s, is_val_s = is_train[order], is_val[order]
    units_s = train[order, 0].astype(int)

    matrices, feature_names = {}, {}
    for fs in ("snapshot", "rolling", "full"):
        Xdf, names = build_features(train_df, base_cols, sensor_cols, fs)
        assert (Xdf["unit"].values == units_s).all()
        scaler = StandardScaler().fit(Xdf[names].values[is_train_s])
        matrices[fs] = scaler.transform(Xdf[names].values)
        feature_names[fs] = names
        print(f"[{fs}] {len(names)} features", flush=True)

    # ---------- Ablation: same configs as Phase 1, validation engines ----
    ablation = {}
    for fs, X in matrices.items():
        hgb = HistGradientBoostingRegressor(**PHASE1_HGB)
        hgb.fit(X[is_train_s], rul_s[is_train_s])
        pred = np.clip(hgb.predict(X[is_val_s]), 0, RUL_CAP)

        healthy = is_train_s & (labels_s == 0)
        iso = IsolationForest(**PHASE1_ISO).fit(X[healthy])
        threshold = float(np.percentile(iso.decision_function(X[healthy]), 5))
        val_mask = is_val_s & (labels_s >= 0)
        y_pred = (iso.decision_function(X[val_mask]) < threshold).astype(int)
        ablation[fs] = {
            "n_features": len(feature_names[fs]),
            "rul_validation_rmse": round(rmse(rul_s[is_val_s], pred), 3),
            "rul_validation_mae": round(mae(rul_s[is_val_s], pred), 3),
            "anomaly_validation": anomaly_metrics(labels_s[val_mask], y_pred),
        }
        print(f"ablation {fs}: {ablation[fs]}", flush=True)

    # Feature set for tuning = best RUL ablation (anomaly reported for all).
    best_fs = min(ablation, key=lambda fs: ablation[fs]["rul_validation_rmse"])
    X = matrices[best_fs]
    X_tr, y_tr, groups_tr = X[is_train_s], rul_s[is_train_s], units_s[is_train_s]
    print(f"tuning on feature set: {best_fs}", flush=True)

    # ---------- Tuning: 3-fold GroupKFold by engine, train engines only ---
    rng = np.random.RandomState(SEED)
    gkf = GroupKFold(n_splits=3)
    folds = list(gkf.split(X_tr, y_tr, groups_tr))

    def cv_rmse(make_model):
        scores = []
        for fit_idx, hold_idx in folds:
            model = make_model()
            model.fit(X_tr[fit_idx], y_tr[fit_idx])
            pred = np.clip(model.predict(X_tr[hold_idx]), 0, RUL_CAP)
            scores.append(rmse(y_tr[hold_idx], pred))
        return float(np.mean(scores)), float(np.std(scores))

    hgb_grid = []
    for _ in range(8):
        hgb_grid.append(dict(
            max_iter=int(rng.choice([150, 250, 350])),
            learning_rate=float(rng.choice([0.03, 0.05, 0.08])),
            max_depth=None if rng.rand() < 0.5 else int(rng.choice([3, 5])),
            max_leaf_nodes=int(rng.choice([15, 31])),
            min_samples_leaf=int(rng.choice([20, 40])),
            l2_regularization=float(rng.choice([0.0, 0.1])),
            random_state=SEED))
    hgb_grid.append(dict(PHASE1_HGB, max_leaf_nodes=31, l2_regularization=0.0))

    rf_grid = []
    for _ in range(3):
        rf_grid.append(dict(
            n_estimators=150,
            max_depth=None if rng.rand() < 0.5 else int(rng.choice([12, 20])),
            min_samples_leaf=int(rng.choice([2, 5, 10])),
            max_features=float(rng.choice([0.3, 0.5])),
            n_jobs=-1, random_state=SEED))

    tuning = {"method": "3-fold GroupKFold by engine within 80 train engines; "
                        "validation engines and official test never used for tuning",
              "feature_set": best_fs, "hist_gradient_boosting": [],
              "random_forest": []}
    for params in hgb_grid:
        mean, std = cv_rmse(lambda p=params: HistGradientBoostingRegressor(**p))
        tuning["hist_gradient_boosting"].append(
            {"params": params, "cv_rmse_mean": round(mean, 3),
             "cv_rmse_std": round(std, 3)})
        print(f"HGB cv {mean:.3f} {params}", flush=True)
    for params in rf_grid:
        mean, std = cv_rmse(lambda p=params: RandomForestRegressor(**p))
        tuning["random_forest"].append(
            {"params": {k: v for k, v in params.items() if k != "n_jobs"},
             "cv_rmse_mean": round(mean, 3), "cv_rmse_std": round(std, 3)})
        print(f"RF cv {mean:.3f} {params}", flush=True)

    best_hgb = min(tuning["hist_gradient_boosting"], key=lambda r: r["cv_rmse_mean"])
    best_rf = min(tuning["random_forest"], key=lambda r: r["cv_rmse_mean"])
    if best_hgb["cv_rmse_mean"] <= best_rf["cv_rmse_mean"]:
        chosen_name, chosen_params = "hist_gradient_boosting", best_hgb["params"]
        make_chosen = lambda: HistGradientBoostingRegressor(**chosen_params)  # noqa: E731
    else:
        chosen_name, chosen_params = "random_forest", best_rf["params"]
        make_chosen = lambda: RandomForestRegressor(n_jobs=-1, **chosen_params)  # noqa: E731
    print(f"chosen RUL model: {chosen_name} {chosen_params}", flush=True)

    # Chosen model, train engines only -> validation metrics (pre-retrain).
    chosen = make_chosen().fit(X_tr, y_tr)
    pred_val = np.clip(chosen.predict(X[is_val_s]), 0, RUL_CAP)
    chosen_validation = {
        "model": chosen_name, "params": chosen_params,
        "feature_set": best_fs, "n_features": len(feature_names[best_fs]),
        "validation_rmse": round(rmse(rul_s[is_val_s], pred_val), 3),
        "validation_mae": round(mae(rul_s[is_val_s], pred_val), 3),
    }

    # Permutation importance (1 repeat, validation engines) for the report.
    from sklearn.inspection import permutation_importance
    perm = permutation_importance(
        chosen, X[is_val_s], rul_s[is_val_s], n_repeats=1,
        random_state=SEED, scoring="neg_root_mean_squared_error")
    top_idx = np.argsort(perm.importances_mean)[::-1][:15]
    top_features = [{"feature": feature_names[best_fs][i],
                     "rmse_increase_when_shuffled": round(
                         float(perm.importances_mean[i]), 3)} for i in top_idx]

    # ---------- Anomaly tuning: same GroupKFold, healthy-only training ----
    anomaly_tuning = []
    labels_tr = labels_s[is_train_s]
    for contamination in (0.01, 0.03, 0.05, 0.08):
        fold_scores = []
        for fit_idx, hold_idx in folds:
            healthy_fit = labels_tr[fit_idx] == 0
            iso = IsolationForest(n_estimators=150,
                                  contamination=contamination,
                                  random_state=SEED)
            iso.fit(X_tr[fit_idx][healthy_fit])
            hold_mask = labels_tr[hold_idx] >= 0
            fold_scores.append((
                iso.decision_function(X_tr[fit_idx][healthy_fit]),
                iso.decision_function(X_tr[hold_idx][hold_mask]),
                labels_tr[hold_idx][hold_mask]))
        for pct in (1.0, 2.5, 5.0, 10.0):
            f1s = []
            for healthy_scores, hold_scores, hold_labels in fold_scores:
                thr = float(np.percentile(healthy_scores, pct))
                f1s.append(anomaly_metrics(
                    hold_labels, (hold_scores < thr).astype(int))["f1"])
            anomaly_tuning.append({
                "contamination": contamination, "threshold_percentile": pct,
                "cv_f1_mean": round(float(np.mean(f1s)), 4),
                "cv_f1_std": round(float(np.std(f1s)), 4)})
            print(f"ISO cv {anomaly_tuning[-1]}", flush=True)
    best_iso_cfg = max(anomaly_tuning, key=lambda r: r["cv_f1_mean"])

    healthy_all_train = is_train_s & (labels_s == 0)
    iso_final = IsolationForest(
        n_estimators=150, contamination=best_iso_cfg["contamination"],
        random_state=SEED).fit(X[healthy_all_train])
    thr_final = float(np.percentile(
        iso_final.decision_function(X[healthy_all_train]),
        best_iso_cfg["threshold_percentile"]))
    val_mask = is_val_s & (labels_s >= 0)
    anomaly_final = {
        "model": f"IsolationForest(n_estimators=150, "
                 f"contamination={best_iso_cfg['contamination']})",
        "threshold_percentile_of_healthy_train_scores":
            best_iso_cfg["threshold_percentile"],
        "feature_set": best_fs,
        "validation": anomaly_metrics(
            labels_s[val_mask],
            (iso_final.decision_function(X[val_mask]) < thr_final).astype(int)),
    }

    # ---------- Final RUL: retrain on all 100 engines, official test once -
    Xtest_df, _ = build_features(test_df, base_cols, sensor_cols, best_fs)
    # Final scaler + model see train+validation engines (documented above).
    Xall_df, _ = build_features(train_df, base_cols, sensor_cols, best_fs)
    final_scaler = StandardScaler().fit(Xall_df[feature_names[best_fs]].values)
    X_all = final_scaler.transform(Xall_df[feature_names[best_fs]].values)
    X_test = final_scaler.transform(Xtest_df[feature_names[best_fs]].values)
    final_model = make_chosen().fit(X_all, rul_s)

    last_idx = []
    test_units_sorted = np.sort(np.unique(test[:, 0]).astype(int))
    # Xtest_df rows are sorted by (unit, cycle): last row per unit is the
    # last observed cycle.
    for u in test_units_sorted:
        rows = np.where(Xtest_df["unit"].values == u)[0]
        last_idx.append(rows[-1])
    pred_test = np.clip(final_model.predict(X_test[last_idx]), 0, RUL_CAP)
    capped_true = np.minimum(test_rul_true, RUL_CAP)
    official = {
        "model": chosen_name, "params": chosen_params,
        "feature_set": best_fs,
        "trained_on": "all 100 run-to-failure engines (train+validation) "
                      "with chosen config; validation metrics above are from "
                      "the pre-retrain train-only model",
        "engines": int(len(last_idx)),
        "rmse_cycles_vs_capped_rul": round(rmse(capped_true, pred_test), 3),
        "mae_cycles_vs_capped_rul": round(mae(capped_true, pred_test), 3),
        "rmse_cycles_vs_uncapped_rul": round(rmse(test_rul_true, pred_test), 3),
        "mae_cycles_vs_uncapped_rul": round(mae(test_rul_true, pred_test), 3),
        "nasa_score_vs_uncapped_rul": round(nasa_score(test_rul_true, pred_test), 2),
    }

    # Local artifact (gitignored binary; reproducible from this script).
    import joblib
    artifacts = os.path.join(HERE, "artifacts")
    os.makedirs(artifacts, exist_ok=True)
    joblib.dump({"rul_model": final_model, "scaler": final_scaler,
                 "feature_names": feature_names[best_fs],
                 "base_cols": base_cols, "sensor_cols": sensor_cols,
                 "feature_set": best_fs, "anomaly_model": iso_final,
                 "anomaly_threshold": thr_final},
                os.path.join(artifacts, "phase2_model.joblib"))

    phase2 = {
        "features": {
            "base_snapshot_features": base_cols,
            "sensor_cols_engineered": sensor_cols,
            "rolling": "trailing mean/std, windows 5/10/20, min_periods=1",
            "lags": [1, 5, 10],
            "trend": "delta x_t - x_{t-w}, w in 5/10/20",
            "ewma_alpha": 0.1,
            "early_cycle_rule": "rolling min_periods=1, std=0 until 2 points, "
                                "lag falls back to engine first value (delta=0)",
            "leakage_rule": "per-engine, causal only (cycle <= t); unit-tested",
        },
        "ablation_validation": ablation,
        "tuning": tuning,
        "chosen_rul_validation_pre_retrain": chosen_validation,
        "top_permutation_features_validation": top_features,
        "anomaly_tuning_cv": anomaly_tuning,
        "anomaly_final_validation": anomaly_final,
        "rul_official_test_last_cycle": official,
        "runtime_seconds": round(time.time() - started, 1),
    }

    metrics_path = os.path.join(HERE, "metrics.json")
    with open(metrics_path) as fh:
        metrics = json.load(fh)
    metrics["phase2"] = phase2
    metrics["limitations"] = [
        "C-MAPSS is a physics simulation, not field data from real engines.",
        "FD001 = single operating condition, single fault mode (HPC degradation); results will not transfer directly to FD002/FD004 multi-condition data.",
        "Anomaly labels are a transparent proxy (RUL<=30), not ground-truth fault labels.",
        "Live API still uses simulator + heuristic RUL; C-MAPSS model not wired in yet (Phase 3).",
    ]
    with open(metrics_path, "w") as fh:
        json.dump(metrics, fh, indent=2)

    make_charts(ablation, capped_true, pred_test)
    print(json.dumps({"ablation": ablation, "chosen_validation": chosen_validation,
                      "anomaly_final": anomaly_final, "official_test": official,
                      "top_features": top_features[:5]}, indent=2))


def make_charts(ablation, capped_true, pred_test):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out = os.path.join(HERE, "charts")
    os.makedirs(out, exist_ok=True)
    sets = ["snapshot", "rolling", "full"]
    labels = ["Snapshot\n(Phase 1)", "+ Rolling", "Full\n(+lag/trend/EWMA)"]

    fig, axes = plt.subplots(1, 2, figsize=(9, 4))
    axes[0].bar(labels, [ablation[s]["rul_validation_rmse"] for s in sets],
                color=["#94a3b8", "#38bdf8", "#34d399"])
    axes[0].set_ylabel("Validation RUL RMSE (cycles, lower=better)")
    axes[0].set_title("Feature ablation — RUL")
    axes[1].bar(labels, [ablation[s]["anomaly_validation"]["f1"] for s in sets],
                color=["#94a3b8", "#38bdf8", "#34d399"])
    axes[1].set_ylabel("Validation anomaly F1 (higher=better)")
    axes[1].set_ylim(0, 1)
    axes[1].set_title("Feature ablation — anomaly")
    for ax in axes:
        ax.grid(alpha=0.3, axis="y")
    fig.tight_layout()
    fig.savefig(os.path.join(out, "phase2_ablation.svg"))
    plt.close(fig)

    fig, ax = plt.subplots(figsize=(5.5, 5))
    ax.scatter(capped_true, pred_test, s=28, alpha=0.75)
    ax.plot([0, RUL_CAP], [0, RUL_CAP], "r--", label="perfect")
    ax.set_xlabel("True RUL (cycles, capped at 125)")
    ax.set_ylabel("Predicted RUL (cycles)")
    ax.set_title("Phase 2 official test FD001: RUL predicted vs actual")
    ax.legend()
    ax.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(os.path.join(out, "phase2_rul_pred_vs_actual.svg"))
    plt.close(fig)


if __name__ == "__main__":
    main()
