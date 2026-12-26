# MachineGuard AI — Industrial Predictive Maintenance Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7)](https://machineguard-dashboard.onrender.com)
[![API Docs](https://img.shields.io/badge/API%20Docs-FastAPI-009688)](https://machineguard-ai-vocy.onrender.com/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/Shreepad-Sharnarthi/-Industrial-Predictive-Maintenance-Anomaly-Detection-Platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Shreepad-Sharnarthi/-Industrial-Predictive-Maintenance-Anomaly-Detection-Platform/actions/workflows/ci.yml)

FastAPI + PostgreSQL + React platform for predictive maintenance: a live
machine-sensor simulator with anomaly detection, plus a trained
**NASA C-MAPSS** model (RUL regression + anomaly detection) served by the
same API. The two are deliberately kept separate and labelled — see below.

**Live demo:** https://machineguard-dashboard.onrender.com ·
**API docs:** https://machineguard-ai-vocy.onrender.com/docs
(free tier — first load may take ~50 s to wake; ML model trains on
startup, status at `/api/v1/ml/model-info`)

## Screenshots

Simulator dashboard — normal operation:

![Dashboard, normal operation](docs/screenshots/dashboard-normal.png)

Fault injected — Isolation Forest flags anomalies, health drops:

![Dashboard, fault injected](docs/screenshots/dashboard-fault-injected.png)

NASA C-MAPSS panel — trained model predicts remaining useful life
(separate from the simulator above):

![NASA C-MAPSS model panel](docs/screenshots/cmapss-panel.png)

ML result charts:

![Phase 2 ablation](ml/charts/phase2_ablation.svg)
![Phase 2 RUL predicted vs actual](ml/charts/phase2_rul_pred_vs_actual.svg)

## Architecture

```mermaid
flowchart LR
    subgraph Dashboard["React dashboard (Render static)"]
        SIM["Simulator machines<br/>4 sensors, fault injection"]
        PANEL["NASA C-MAPSS panel<br/>sample-engine prediction"]
    end
    subgraph API["FastAPI (Render Docker)"]
        SIMAPI["Simulator AI<br/>Isolation Forest + health score<br/>heuristic RUL (labelled)"]
        MLAPI["Trained C-MAPSS model<br/>212 rolling/lag/trend features<br/>HGB RUL + Isolation Forest"]
        TRAIN["Train-on-startup<br/>download FD001, SHA-256 verified,<br/>cache artifact"]
    end
    DB[("PostgreSQL<br/>readings / predictions / alerts<br/>SQLite fallback")]
    SIM --> SIMAPI
    PANEL --> MLAPI
    TRAIN --> MLAPI
    SIMAPI --> DB
    MLAPI --> DB
```

## AI model — how it works
- **Sensor simulator** (`backend/app/services/simulator.py`): generates
  temperature (°C), vibration (mm/s), pressure (bar) and RPM readings with
  slow thermal drift and injectable faults (overheating, high vibration…).
- **Anomaly detection** (`backend/app/services/anomaly.py`): an
  **Isolation Forest** (scikit-learn, 200 trees, contamination 0.05) trained
  on 500 normal readings. Anomalies are isolated in fewer random splits, so
  they get a negative `decision_function` score. Features are standardised
  with `StandardScaler`.
- **Health score (0–100)**: mapped from the anomaly score; anomalies cap at 45.
- **RUL estimate**: transparent heuristic from health score
  (`2000 × (health/100)²` hours) — an estimate, **not** a trained regressor,
  and labelled as such in the API.

## Phase 1+2 — Real-dataset ML evaluation (NASA C-MAPSS FD001)

Offline evaluation on the NASA C-MAPSS turbofan degradation benchmark
(FD001: 100 train / 100 test engines). Split **by engine** (80 train /
20 validation, seed 42), scaler fit on train only, RUL capped at 125.
Full methodology, EDA and limitations: [`ml/REPORT.md`](ml/REPORT.md);
exact numbers: [`ml/metrics.json`](ml/metrics.json).

| Task | Phase 1 (snapshot) | Phase 2 (rolling/lag/trend + tuning) |
|---|---|---|
| Anomaly detection (IsolationForest, healthy-only training, held-out engines) | P **0.796** · R **0.974** · F1 **0.876** | P **0.957** · R **0.929** · F1 **0.943** (stricter tuned threshold) |
| RUL regression (HistGradientBoosting, official test FD001, 100 engines) | RMSE **17.24** · MAE **12.08** cycles | RMSE **14.97** · MAE **11.29** cycles (vs capped RUL) |
| RUL validation (per-cycle, held-out engines) | RMSE 16.90 vs mean baseline 41.72 | RMSE **14.36** (ablation: snapshot 16.90 -> +rolling 14.78 -> full 14.62) |

Dataset: A. Saxena and K. Goebel (2008), "Turbofan Engine Degradation
Simulation Data Set", NASA Prognostics Data Repository, NASA Ames.
C-MAPSS is a physics simulation, not field data.

## Phase 3 — Trained model served in API + persistence

The Phase 2 model is served by FastAPI, **separate from the simulator**:
the simulator machines use 4 sensors + heuristic RUL, while the C-MAPSS
model consumes turbofan history (3 settings + 21 sensors per cycle).
It is never applied to simulator data.

- **Model lifecycle:** the binary artifact is not committed. On startup
  a background thread downloads FD001 (SHA-256 verified), builds the
  exact 212 Phase 2 features, trains the exact chosen configs
  (HGB `max_iter=350, lr=0.03, max_leaf_nodes=15, min_samples_leaf=20`;
  IsolationForest 150 trees, contamination 0.01, 1st-percentile
  threshold; scaler+RUL+anomaly fit on all 100 engines, matching the
  final-model recipe behind the metrics above), and caches the artifact
  to `MODEL_CACHE_DIR`. Measured cold start locally: ~20 s including
  download; cached restart ~0.2 s. Health/simulator endpoints serve
  immediately; ML predict returns `503` with status until ready.
  `ML_AUTOTRAIN=0` disables startup training.
- **Endpoints:** `GET /api/v1/ml/model-info` (version, status, config,
  committed metrics), `GET /api/v1/ml/sample-engine` (held-out NASA
  test engine + true RUL), `POST /api/v1/ml/predict-rul`
  (`{engine_id, history:[{cycle, setting_1..3, s1..s21}]}` ->
  predicted RUL cycles + anomaly flag/score).
- **Persistence:** SQLAlchemy models `readings`, `predictions`,
  `alerts` + Alembic migration `0001`. Simulator readings/alerts and
  ML predictions are stored; readings/health/alerts endpoints read
  from the DB (in-memory only as fallback if DB is down).
  `DATABASE_URL` set -> PostgreSQL (asyncpg; `postgres://` normalized);
  unset -> SQLite file fallback. `docker compose up` runs Postgres 16
  wired to the backend. On Render, `render.yaml` declares a free
  PostgreSQL (`machineguard-db`) + `DATABASE_URL` fromDatabase —
  **one manual step:** sync the Blueprint in the Render dashboard once
  to provision it on the existing services. Render free Postgres
  expires ~30 days after creation; after expiry the API falls back to
  ephemeral SQLite rather than crashing.
- **Dashboard:** clearly-labelled NASA C-MAPSS panel (metrics, model
  status, "Run sample NASA engine" -> predicted vs true RUL).

Reproduce:
```bash
pip install -r ml/requirements.txt
python ml/download_data.py
python ml/phase1_cmapss.py
python ml/phase2_cmapss.py   # rolling/lag/trend features + tuning
python -m pytest ml/tests -q
```

## API
| Endpoint | Purpose |
|---|---|
| `POST /api/v1/machines/{id}/simulate` | Generate readings + AI predictions |
| `POST /api/v1/machines/{id}/predict` | Score one reading |
| `GET /api/v1/machines/{id}/health` | Latest health score + RUL estimate |
| `GET /api/v1/machines/{id}/readings` | Reading history (database) |
| `GET /api/v1/machines/{id}/alerts` | Stored anomaly alerts |
| `GET /api/v1/ai/model-info` | Simulator model details |
| `GET /api/v1/ml/model-info` | Trained C-MAPSS model status/config/metrics |
| `GET /api/v1/ml/sample-engine` | Held-out NASA test engine + true RUL |
| `POST /api/v1/ml/predict-rul` | Predict RUL cycles from engine history |
| `WS /api/v1/ws/machines/{id}` | Stream 10 live scored readings |
| `GET /api/v1/health`, `/health/database` | Service / DB health |

## Run with Docker (one command)
```bash
docker compose up --build
# API docs: http://localhost:8002/docs
```

## Run locally
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --port 8002 --reload
```

## Tests
```bash
cd backend && python -m pytest tests/ -q
```
Backend suite: 40 tests (simulator AI/API, database, ML serving
validation/status, persistence round-trip). ML suite: 15 tests
(`python -m pytest ml/tests -q`).

## Stack
Python · FastAPI · PostgreSQL · SQLAlchemy 2.0 (async) · Alembic ·
scikit-learn · React + Vite · Docker


## Roadmap
- [x] Persist readings/alerts in PostgreSQL models + Alembic migration
- [x] Serve trained C-MAPSS model in FastAPI + dashboard panel
- [ ] React dashboard chart wired to WebSocket stream
- [x] Screenshots + CI (Phase 4, public-ready)
- [ ] Owner review, then make repository public
      (checklist: [`docs/PUBLIC_RELEASE_CHECKLIST.md`](docs/PUBLIC_RELEASE_CHECKLIST.md))

## Limitations

- Simulator RUL is a labelled heuristic, not a trained regressor; the
  trained model is the separate C-MAPSS panel/API above.
- C-MAPSS FD001 is NASA physics-simulation data (easiest subset: one
  operating condition, one fault mode), not field data. Anomaly labels in
  evaluation are a near-failure proxy (RUL ≤ 30 cycles).
- Render free tier sleeps when idle; free PostgreSQL expires ~30 days
  after creation, after which the API falls back to ephemeral SQLite.
- First ML prediction after a cold deploy waits for train-on-startup
  (~80 s on Render free); `503` + status is returned meanwhile.

## Author

**Shreepad Sharnarthi** — Python Backend Developer
[GitHub](https://github.com/Shreepad-Sharnarthi) ·
[LinkedIn](https://linkedin.com/in/shreepadsharnarthi)

## License

[MIT](LICENSE)
