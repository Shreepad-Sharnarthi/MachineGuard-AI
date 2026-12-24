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
