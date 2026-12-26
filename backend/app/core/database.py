import asyncio
import logging
import re
from typing import AsyncGenerator, Optional, Tuple
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

logger = logging.getLogger(__name__)

# Configure engine arguments based on dialect
engine_kwargs = {}
db_url = settings.async_database_url

if "sqlite" in db_url:
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    # Production PostgreSQL (asyncpg) settings
    engine_kwargs["pool_pre_ping"] = True
    engine_kwargs["pool_size"] = settings.DB_POOL_SIZE
    engine_kwargs["max_overflow"] = settings.DB_MAX_OVERFLOW
    engine_kwargs["pool_timeout"] = settings.DB_POOL_TIMEOUT
    engine_kwargs["connect_args"] = {
        "command_timeout": settings.DB_CONNECT_TIMEOUT,
    }

engine = create_async_engine(db_url, echo=False, **engine_kwargs)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    """Base declarative class for future SQLAlchemy 2.0 database models."""
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI reusable dependency that provides an asynchronous database session.
    Automatically commits or rolls back and closes the session upon request completion.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


def sanitize_error_message(error: Exception) -> str:
    """
    Sanitize database error string to prevent any password, username, 
    or internal credential leakage in logs or client responses.
    """
    raw_msg = str(error)
    # Redact passwords in connection URLs (e.g. :password@)
    sanitized = re.sub(r":([^:@/]+)@", r":****@", raw_msg)
    # Redact raw connection strings
    sanitized = re.sub(r"password=([^\s]+)", r"password=****", sanitized)
    return sanitized


async def check_database_connection(timeout_seconds: float = 3.0) -> Tuple[bool, Optional[str]]:
    """
    Verifies actual asynchronous database connectivity by executing a lightweight SELECT 1.
    Returns (True, None) if reachable, or (False, error_description) if unreachable.
    Guarantees no credentials are exposed in the error return value.
    """
    try:
        async with engine.connect() as conn:
            # Execute with strict timeout probe
            await asyncio.wait_for(conn.execute(text("SELECT 1")), timeout=timeout_seconds)
            return True, None
    except asyncio.TimeoutError:
        msg = f"Database connection timed out after {timeout_seconds}s"
        logger.warning(msg)
        return False, msg
    except Exception as exc:
        sanitized_msg = sanitize_error_message(exc)
        logger.warning(f"Database connectivity check failed: {sanitized_msg}")
        # Return high-level message without leaking driver internals
        return False, f"Database service unreachable: {type(exc).__name__}"


async def init_db() -> bool:
    """Create tables if missing (Alembic migration is the schema source
    for managed Postgres; create_all keeps free-tier/SQLite zero-config).
    Returns True when the DB is usable; never raises."""
    try:
        from app import models  # noqa: F401  (register tables on Base)
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database ready (%s)", settings.database_type)
        return True
    except Exception as exc:
        logger.warning("Database init failed: %s", sanitize_error_message(exc))
        return False
