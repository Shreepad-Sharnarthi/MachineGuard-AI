from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.machines import router as machines_router
from app.api.v1.ml import router as ml_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["Health"])
api_router.include_router(machines_router)
api_router.include_router(ml_router)
