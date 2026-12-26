# Contributing

Thanks for your interest in MachineGuard AI.

## Development setup

```bash
# Backend + ML dependencies
pip install -r backend/requirements.txt -r ml/requirements.txt

# Backend API (http://localhost:8002/docs)
cd backend && uvicorn app.main:app --port 8002 --reload

# Frontend dashboard
cd frontend && npm ci && npm run dev
```

Or run the full stack (API + PostgreSQL) with Docker:

```bash
docker compose up --build
```

## Tests

```bash
cd backend && python -m pytest tests/ -q   # backend suite
python -m pytest ml/tests -q               # ML suite (no dataset download)
cd frontend && npm run build               # frontend build
```

CI runs all three on every push/PR to `main`.

## ML experiments

```bash
python ml/download_data.py    # NASA C-MAPSS FD001 (SHA-256 verified)
python ml/phase1_cmapss.py    # snapshot-feature baseline evaluation
python ml/phase2_cmapss.py    # rolling/lag/trend features + tuning
```

Methodology and results: [`ml/REPORT.md`](ml/REPORT.md).

## Guidelines

- Keep the simulator demo and the trained C-MAPSS model clearly separate —
  never apply the turbofan model to simulator data or overclaim metrics.
- No secrets in commits. Copy `.env.example` to `.env` for local config;
  `.env` is gitignored.
- Add tests for behaviour changes, especially around feature engineering
  (leakage tests) and API validation.
