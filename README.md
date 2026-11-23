# MachineGuard AI — Intelligent Predictive Maintenance Platform

Industrial Machine Monitoring and Predictive Maintenance Platform.

---

## Task 1: Project Initialization & Basic Setup

This repository has completed **Task 1: Project Initialization and Basic Setup** according to specifications.

### Technology Stack
- **Frontend**: React 18, Vite 5, TypeScript, Tailwind CSS 3.4, Lucide Icons
- **Backend**: Python 3.11+ (tested on Python 3.13), FastAPI, Uvicorn, Pydantic v2
- **Port Architecture**:
  - Frontend: `http://localhost:5177`
  - Backend: `http://localhost:8002`
  - Swagger API Docs: `http://localhost:8002/docs`

---

## Directory Structure

```
.
├── .env.example              # Root environment template
├── .gitignore                # Git ignore configuration
├── README.md                 # Project documentation
├── backend/
│   ├── .venv/                # Python virtual environment
│   ├── requirements.txt      # Backend Python dependencies
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI entrypoint (Port 8002, CORS for 5177)
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py     # Application configuration & Pydantic settings
│   │   └── api/
│   │       ├── __init__.py
│   │       └── v1/
│   │           ├── __init__.py
│   │           └── health.py # Health check endpoint (/api/v1/health)
│   └── tests/
│       ├── __init__.py
│       └── test_health.py    # Backend verification test suite
└── frontend/
    ├── package.json          # Node dependencies & direct scripts
    ├── vite.config.ts        # Vite configuration (port 5177, host 0.0.0.0, strictPort)
    ├── tailwind.config.js    # Tailwind CSS configuration
    ├── postcss.config.js     # PostCSS setup
    ├── tsconfig.json         # TypeScript configuration
    ├── tsconfig.node.json
    ├── .env                  # Frontend environment configuration
    ├── .env.example
    ├── index.html            # Web entry point
    └── src/
        ├── vite-env.d.ts     # Vite environment types
        ├── index.css         # Tailwind CSS directives
        ├── main.tsx          # React DOM root
        └── App.tsx           # MachineGuard AI verification dashboard
```

---

## Local Setup & Running Instructions

### 1. Backend Setup (FastAPI on Port 8002)

1. Open a terminal in the root directory and activate the Python virtual environment:
   ```powershell
   # Windows PowerShell
   .\backend\.venv\Scripts\Activate.ps1
   ```
   Or on Linux / macOS:
   ```bash
   source backend/.venv/bin/activate
   ```

2. If needed, install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Start the FastAPI server on port 8002:
   ```bash
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload --app-dir backend
   ```

4. Verify backend health endpoint:
   - Endpoint: `http://localhost:8002/api/v1/health`
   - Interactive Swagger Docs: `http://localhost:8002/docs`

---

### 2. Frontend Setup (React + Vite on Port 5177)

1. Open a terminal in the `frontend` directory:
   ```powershell
   cd frontend
   ```

2. If needed, install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server on port 5177:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5177` in your browser.
   The interface will display the **MachineGuard AI** system status and query the backend health endpoint in real time.

---

### 3. Verification

- **Frontend Production Build**:
  ```bash
  cd frontend
  npm run build
  ```
  Expected output: Built successfully without type or bundling errors.

- **Backend Health Check Test**:
  ```bash
  python backend/tests/test_health.py
  ```
  Expected output: `ALL TESTS COMPLETED SUCCESSFULLY!`
