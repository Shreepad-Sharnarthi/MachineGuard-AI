from datetime import datetime, timezone
from fastapi import APIRouter, status
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.database import check_database_connection

router = APIRouter()


@router.get("/health", summary="Service Health Check")
async def health_check():
    """
    Returns basic health status of the MachineGuard AI backend service.
    Fast API probe that does not perform heavy I/O operations.
    """
    return {
        "status": "ok",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/health/database", summary="Database Connectivity Health Check")
async def database_health_check():
    """
    Checks actual asynchronous connectivity to the configured database.
    Performs an active SELECT 1 probe with strict timeout.
    Returns HTTP 200 if connected, or HTTP 503 if unreachable (with sanitized error details).
    """
    is_connected, error_msg = await check_database_connection(timeout_seconds=3.0)
    db_type = "postgresql" if "postgresql" in settings.async_database_url else "sqlite"
    now_iso = datetime.now(timezone.utc).isoformat()

    if is_connected:
        return {
            "status": "ok",
            "database": "connected",
            "database_type": db_type,
            "timestamp": now_iso,
        }
    
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "status": "unavailable",
            "database": "disconnected",
            "database_type": db_type,
            "error": error_msg or "Database connection verification failed",
            "timestamp": now_iso,
        },
    )
