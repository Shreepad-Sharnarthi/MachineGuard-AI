# MachineGuard AI — Industrial Predictive Maintenance Platform

FastAPI + PostgreSQL + React platform that simulates industrial machine
sensors and uses **AI anomaly detection** to flag faults before breakdown.

> Status: MVP. Backend AI + API working with tests; frontend dashboard and
> persistent DB models are the next step. Repository is private pending review.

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
C-MAPSS is a physics simulation, not field data. The live API above still
serves the simulator demo with heuristic RUL — the C-MAPSS model is not
wired into the API yet.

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
| `GET /api/v1/machines/{id}/readings` | Reading history (in-memory MVP store) |
| `GET /api/v1/ai/model-info` | Model details |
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
New AI/API tests: `tests/test_ai.py` (10) + `tests/test_api_machines.py` (8),
plus existing health/database tests. Verified locally: 18/18 new tests pass.

## Stack
Python · FastAPI · PostgreSQL · SQLAlchemy 2.0 (async) · Alembic ·
scikit-learn · React + Vite · Docker

## Screenshots
_Coming soon — add dashboard screenshot/GIF before making public._

## Roadmap
- [ ] Persist readings/alerts in PostgreSQL models + Alembic migration
- [ ] React dashboard chart wired to WebSocket stream
- [ ] Screenshots, CI, then make repository public
