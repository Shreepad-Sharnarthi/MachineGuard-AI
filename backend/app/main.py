import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import api_router
from app.core.config import settings
from app.core.database import init_db
from app.ml.serving import manager as ml_manager

logging.basicConfig(level=settings.LOG_LEVEL)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # DB tables (Postgres via DATABASE_URL, else SQLite fallback).
    await init_db()
    # Train/load the C-MAPSS model in a background thread; health and
    # simulator endpoints serve immediately either way.
    if os.environ.get("ML_AUTOTRAIN", "1") != "0":
        ml_manager.ensure_started()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=("MachineGuard AI — Industrial Predictive Maintenance & "
                 "Anomaly Detection Platform API"),
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    lifespan=lifespan,
)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False,
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/", tags=["Root"])
async def root():
    return {"message": f"Welcome to {settings.APP_NAME} API", "docs": "/docs",
            "health": f"{settings.API_V1_PREFIX}/health",
            "ml_model_info": f"{settings.API_V1_PREFIX}/ml/model-info"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.BACKEND_HOST,
                port=settings.BACKEND_PORT, reload=True)
