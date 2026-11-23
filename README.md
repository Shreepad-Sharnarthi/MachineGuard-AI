# MachineGuard AI — Intelligent Predictive Maintenance Platform

Industrial Machine Monitoring and Predictive Maintenance Platform.

---

## Architecture & Progress

- **Task 1**: Project Initialization & Basic Setup (FastAPI on Port 8002, React + Vite on Port 5177).
- **Task 2**: Frontend Redesign with Precision Industrial Command Center UI.
- **Task 3**: PostgreSQL Database Foundation (Asynchronous SQLAlchemy 2.0, asyncpg, Alembic, `/api/v1/health/database`).

---

## Technology Stack

- **Frontend**: React 18, Vite 5, TypeScript, Tailwind CSS 3.4, Lucide Icons (Port `5177`)
- **Backend**: Python 3.11+ (Python 3.13), FastAPI, Uvicorn, Pydantic v2 (Port `8002`)
- **Database Architecture**: PostgreSQL 16+, SQLAlchemy 2.0 (asyncio + asyncpg), Alembic migrations
- **Endpoints**:
  - Application Service Root: `http://localhost:8002/`
  - Base Health Check: `http://localhost:8002/api/v1/health`
  - Database Health Check: `http://localhost:8002/api/v1/health/database`
  - Interactive Swagger Docs: `http://localhost:8002/docs`
  - Frontend Client: `http://localhost:5177/`

---

## Directory Structure

```
.
├── .env.example              # Root environment template with PostgreSQL variables
├── .gitignore                # Git ignore configuration
├── README.md                 # Project documentation
├── backend/
│   ├── .venv/                # Python virtual environment (Python 3.13)
│   ├── requirements.txt      # Backend dependencies (FastAPI, SQLAlchemy, asyncpg, greenlet, etc.)
│   ├── alembic.ini           # Alembic configuration
│   ├── alembic/
│   │   ├── env.py            # Async Alembic runtime environment
│   │   ├── script.py.mako    # Revision template
│   │   └── versions/         # Migration versions
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI entrypoint (Port 8002, CORS for 5177)
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py     # Pydantic v2 settings, PostgreSQL connection strings & masking
│   │   │   └── database.py   # Async SQLAlchemy 2.0 engine, get_db dependency, health check
│   │   └── api/
│   │       ├── __init__.py
│   │       └── v1/
│   │           ├── __init__.py
│   │           └── health.py # /api/v1/health and /api/v1/health/database endpoints
│   ├── scripts/
│   │   └── create_db.py      # Automated database creation helper
│   └── tests/
│       ├── __init__.py
│       ├── test_health.py    # Health endpoints test suite
│       └── test_database.py  # Database connection, masking & session dependency tests
└── frontend/                 # React 18 + Vite 5 + TypeScript on Port 5177
```

---

## PostgreSQL Database Setup & Instructions

### 1. Environment Configuration

Copy `.env.example` to `.env` or set environment variables:
```bash
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=machineguard_db

# Optional direct connection URL override
# DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/machineguard_db
```

### 2. Database Initialization

To create the `machineguard_db` database on an active PostgreSQL server:
```powershell
# From project root:
$env:PYTHONPATH="backend"
.\backend\.venv\Scripts\python.exe backend\scripts\create_db.py
```

### 3. Alembic Migrations

Verify migration environment:
```powershell
Set-Location backend
.\.venv\Scripts\alembic.exe -c alembic.ini current
```

---

## Local Running & Verification Instructions

### 1. Run Backend (Port 8002)

```powershell
# From project root:
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload --app-dir backend
```

Verify endpoints:
- `http://localhost:8002/api/v1/health` &rarr; `{"status": "ok", "app_name": "MachineGuard AI", ...}`
- `http://localhost:8002/api/v1/health/database` &rarr; `{"status": "ok", "database": "connected", "database_type": "postgresql", ...}`

### 2. Run Backend Tests

```powershell
$env:PYTHONPATH="backend"
.\backend\.venv\Scripts\python.exe backend\tests\test_database.py
.\backend\.venv\Scripts\python.exe backend\tests\test_health.py
```

### 3. Run Frontend (Port 5177)

```powershell
cd frontend
npm run dev
```
Open [http://localhost:5177](http://localhost:5177) in your browser.
