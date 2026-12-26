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
- Single-cycle snapshot features only — no rolling/lag/trend features yet
  (Phase 2), which should improve RUL further.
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
