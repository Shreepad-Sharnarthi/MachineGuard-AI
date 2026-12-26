# MachineGuard Phase 1 — Real-Dataset ML Evaluation (NASA C-MAPSS FD001)

Phase 1 goal: move from a simulator-only ML demo to honest, reproducible
metrics on a real benchmark dataset. The live dashboard/API still run the
sensor simulator with heuristic RUL; the C-MAPSS models below are evaluated
offline and are **not** wired into the live API yet (that is Phase 3).

## Dataset

- **NASA C-MAPSS Turbofan Engine Degradation Simulation, subset FD001**:
  100 train engines run to failure (20,631 rows), 100 test engines stopped
  before failure (13,096 rows) with true remaining life in `RUL_FD001.txt`.
  Each row: unit, cycle, 3 operational settings, 21 sensors.
  FD001 = single operating condition (sea level), single fault mode
  (high-pressure compressor degradation).
- Source: NASA Prognostics Center of Excellence repository
  (https://www.nasa.gov/ames/intelligent-systems/pcoe/datasets/).
  The official S3 direct link returned HTTP 403 on 2026-12-26, so
  `ml/download_data.py` fetches the original `.txt` files from the Hugging
  Face mirror `Fer2545/NASA-C-MAPSS-Turbofan-Engine` and verifies row
  counts, column width, and SHA-256 (hashes recorded in `ml/metrics.json`).
- Citation: A. Saxena and K. Goebel (2008), "Turbofan Engine Degradation
  Simulation Data Set", NASA Prognostics Data Repository, NASA Ames
  Research Center, Moffett Field, CA. The repository page carries no
  explicit licence and asks that publications acknowledge the repository
  and data donor — so raw data is downloaded, never committed.
- Honest label: C-MAPSS is a **physics simulation** of engine degradation,
  not field data from real engines.

## EDA findings

- Train engines live 128–362 cycles (median 199).
- 7 features are (near-)constant in FD001 and were dropped (fit on train
  engines only): `setting_3, s1, s5, s10, s16, s18, s19`. 17 features used.
- Sensors most correlated with RUL: s11 (−0.696), s4 (−0.679), s12 (0.672),
  s7 (0.657), s15 (−0.643), s21 (0.636). Several sensors drift clearly as
  failure approaches — see `charts/sensor_degradation.svg`.

## Methodology (no leakage)

- **Split by engine, never by row**: 80 train engines (16,561 rows) /
  20 held-out validation engines (4,070 rows), seed 42. Cycles from one
  engine never appear on both sides.
- Scaler and constant-feature dropping fit on train engines only.
- **RUL target**: `max_cycle − cycle`, capped at 125 cycles (standard
  piecewise cap: early-life RUL is treated as "healthy plateau").
  Models: mean baseline, RandomForest (300 trees), HistGradientBoosting.
  Selected on validation RMSE; final check once on official `test_FD001`
  last cycle of each of the 100 test engines vs `RUL_FD001.txt`.
- **Anomaly detection**: IsolationForest (200 trees, contamination 0.05 —
  same configuration as the live demo) trained **only on healthy rows
  (RUL > 50)** of the 80 train engines (12,481 rows). Threshold fixed
  before validation as the 5th percentile of decision scores on that
  healthy training data. Validation labels are a transparent proxy:
  positive = near failure (RUL ≤ 30, 620 rows), negative = healthy
  (RUL > 50, 3,050 rows), grey zone RUL 31–50 excluded (400 rows).

## Results (exact values in `ml/metrics.json`)

### RUL regression — validation engines, per-cycle

| Model | RMSE (cycles) | MAE (cycles) |
|---|---:|---:|
| Mean baseline | 41.721 | 36.930 |
| RandomForest | 17.016 | 12.353 |
| HistGradientBoosting | **16.899** | **12.302** |

### RUL — official test FD001, last cycle, 100 engines (HistGradientBoosting)

| Metric | Value |
|---|---:|
| RMSE vs capped (125) RUL | **17.236 cycles** |
| MAE vs capped RUL | **12.078 cycles** |
| RMSE vs uncapped RUL | 18.257 cycles |
| MAE vs uncapped RUL | 13.148 cycles |
| NASA asymmetric score (uncapped, lower=better) | 974.49 |

See `charts/rul_pred_vs_actual.svg`.

### Anomaly detection — held-out validation engines

| Metric | Value |
|---|---:|
| Precision | **0.796** |
| Recall | **0.974** |
| F1 | **0.876** |
| Confusion matrix | TN 2895 · FP 155 · FN 16 · TP 604 |

See `charts/anomaly_scores.svg`. High recall / lower precision is the right
trade-off for maintenance alerting (missing a near-failure is worse than a
false alarm), and the threshold was not tuned on validation labels.

## Limitations

- C-MAPSS is simulated degradation, not real engine field data.
- FD001 is the easiest subset (one condition, one fault mode); FD002/FD004
  multi-condition results would be worse and are future work.
- Anomaly labels (RUL ≤ 30) are a proxy, not ground-truth fault labels.
- Single-cycle snapshot features only in Phase 1 (Phase 2 below adds
  rolling/lag/trend features).
- Live API still serves simulator + heuristic RUL; serving the trained
  C-MAPSS model is Phase 3.

## Reproduce

```bash
pip install -r ml/requirements.txt
python ml/download_data.py     # downloads + verifies FD001 into ml/data/
python ml/phase1_cmapss.py     # writes ml/metrics.json + ml/charts/*.svg
python -m pytest ml/tests -q   # core-logic tests, no download needed
```

`ml/requirements.txt` is separate from `backend/requirements.txt` so the
live API Docker image does not carry pandas/matplotlib.

## Phase 2 — Rolling/lag/trend features + tuning

Phase 2 goal: test whether time-window features and tuning beat the Phase 1
snapshot model, on the **same engine split** (80 train / 20 validation,
seed 42). Code: `ml/features.py` + `ml/phase2_cmapss.py`.

### Features (`ml/features.py`, leakage unit-tested)

Per sensor (15 sensors; operational settings stay snapshot-only):
trailing rolling mean/std over 5/10/20 cycles, lags 1/5/10, trend deltas
`x_t - x_{t-w}` for w=5/10/20, and EWMA (alpha 0.1). Every feature at
cycle t uses only that engine's rows with cycle <= t, computed per engine —
no cross-engine bleed, no future leakage (tests in `ml/tests/test_features.py`
prove both on a synthetic fixture). Early cycles: rolling `min_periods=1`,
std = 0 until 2 points exist, lag falls back to the engine's first value
(delta = 0). Same rules apply at inference on a partial trajectory.

### Ablation — validation engines, Phase 1 model configs

| Feature set | Features | RUL RMSE | RUL MAE | Anomaly P | Anomaly R | Anomaly F1 |
|---|---:|---:|---:|---:|---:|---:|
| Snapshot (Phase 1) | 17 | 16.899 | 12.302 | 0.809 | 0.977 | 0.885 |
| + Rolling mean/std | 107 | 14.782 | 10.491 | 0.796 | 0.965 | 0.872 |
| Full (+lag/trend/EWMA) | 212 | 14.615 | 9.879 | 0.793 | 0.971 | 0.873 |

Rolling features are the big win for RUL (RMSE 16.90 -> 14.78); lag/trend/
EWMA add a smaller gain (14.62). For anomaly detection the engineered
features do **not** help at the Phase 1 threshold (F1 0.876 Phase 1 ->
0.873 full; small run-to-run variation
in Isolation Forest scoring accounts for the snapshot row differing slightly
from the Phase 1 report). See `charts/phase2_ablation.svg`.

### Tuning (no validation/test leakage)

3-fold **GroupKFold by engine inside the 80 train engines only**;
validation engines and the official test were never used for tuning.
Budget: HistGradientBoosting 9 configs (incl. Phase 1 config), RandomForest
3 configs x 150 trees, on the full feature set. Best CV RMSE:
HistGradientBoosting 17.318
vs RandomForest 17.866
(CV RMSE is higher than validation RMSE because each fold trains on fewer
engines and fold engines differ in difficulty). Chosen:
`HistGradientBoosting(max_iter=350, learning_rate=0.03, max_leaf_nodes=15,
min_samples_leaf=20)`. Pre-retrain validation (train engines only):
**RMSE 14.363 / MAE 9.918 cycles**
vs Phase 1 16.899 / 12.302.

Top permutation-importance features on validation engines (RMSE increase
when shuffled): `s6_ewma` (3.58), `s4_rollmean5` (2.20), `s11_rollmean5` (2.13), `s9_rollmean5` (0.97), `s4_rollmean10` (0.86).
Windowed/EWMA features dominate — degradation is a trend, not a snapshot.

### Anomaly tuning

Contamination x threshold-percentile grid under the same engine GroupKFold.
Finding: with a percentile-of-healthy-scores threshold, `contamination`
only shifts the decision score by a constant, so it cancels out — the
effective knob is the threshold percentile. CV chose the 1st percentile
(stricter than Phase 1's 5th). Final model (full features, healthy-only
training, 1st-percentile threshold) on validation engines:
**Precision 0.957 · Recall 0.929 · F1 0.943**
(TN 3024 · FP 26 ·
FN 44 · TP 576),
vs Phase 1 F1 0.876 (P 0.796 / R 0.974). Honest trade-off: F1 and precision
improve a lot, recall drops from 0.974 to 0.929 — for safety-
critical alerting the Phase 1 threshold may still be preferable; the
operating point should be chosen by false-alarm vs missed-fault cost.

### Final RUL — official test FD001 (touched once)

Chosen config retrained on **all 100 run-to-failure engines**
(train+validation) before this evaluation; validation numbers above are
from the pre-retrain model. Last cycle of 100 test engines:

| Metric | Phase 1 | Phase 2 |
|---|---:|---:|
| RMSE vs capped RUL | 17.236 | **14.974** |
| MAE vs capped RUL | 12.078 | **11.287** |
| RMSE vs uncapped RUL | 18.257 | **16.010** |
| NASA score (lower=better) | 974.49 | **425.05** |

See `charts/phase2_rul_pred_vs_actual.svg`. The trained artifact is saved
locally to `ml/artifacts/phase2_model.joblib` (gitignored binary,
reproducible by rerunning the script); serving it in the live API is
Phase 3 — the live demo still runs the simulator + heuristic RUL.

### Phase 2 limitations

- Tuning budget was small (9 HGB + 3 RF configs, 3 folds) due to compute;
  a wider search / more folds could squeeze a little more.
- Anomaly F1 gain comes mostly from threshold choice, not features.
- FD001-only, simulated data, proxy anomaly labels — as Phase 1.

### Reproduce Phase 2

```bash
pip install -r ml/requirements.txt
python ml/download_data.py
python ml/phase2_cmapss.py   # updates ml/metrics.json (phase2 section) + charts
python -m pytest ml/tests -q
```

