import asyncio
import os
import sys

import pytest
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.config import Settings
from app.core.database import Base
from app import models  # noqa: F401
from app.services import persistence


@pytest.fixture()
def sqlite_db(monkeypatch):
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        connect_args={"check_same_thread": False}, poolclass=StaticPool)
    session_local = async_sessionmaker(bind=engine, expire_on_commit=False)
    monkeypatch.setattr(persistence, "AsyncSessionLocal", session_local)

    async def setup():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    asyncio.run(setup())
    yield
    asyncio.run(engine.dispose())


def _row(anomaly=False):
    return {"timestamp": "2026-12-26T00:00:00+00:00", "temperature_c": 65.0,
            "vibration_mm_s": 2.5, "pressure_bar": 6.0, "rpm": 1480.0,
            "is_anomaly": anomaly, "anomaly_score": -0.2 if anomaly else 0.1,
            "health_score": 40.0 if anomaly else 90.0,
            "rul_hours_estimate": 320 if anomaly else 1620}


def test_readings_round_trip_and_alert(sqlite_db):
    async def run():
        assert await persistence.save_readings("m1", [_row(), _row(True)])
        rows = await persistence.recent_readings("m1", 10)
        assert len(rows) == 2 and rows[1]["is_anomaly"] is True
        stats = await persistence.machine_stats("m1")
        assert stats["total_readings"] == 2
        assert stats["total_anomalies"] == 1
        alerts = await persistence.recent_alerts("m1")
        assert len(alerts) == 1 and "Anomaly" in alerts[0]["message"]
    asyncio.run(run())


def test_prediction_stored(sqlite_db):
    async def run():
        assert await persistence.save_prediction(
            "cmapss-test-1", "cmapss-fd001-phase2-v1", 28.5, "cycles",
            True, -0.05, detail={"cycles_used": 200})
        alerts = await persistence.recent_alerts("cmapss-test-1")
        assert len(alerts) == 1
    asyncio.run(run())


def test_database_url_normalization():
    assert Settings(DATABASE_URL="postgres://u:p@h:5432/db").async_database_url \
        == "postgresql+asyncpg://u:p@h:5432/db"
    assert Settings(DATABASE_URL="postgresql://u:p@h/db").database_type \
        == "postgresql"
    assert Settings(DATABASE_URL="sqlite:///./x.db").async_database_url \
        == "sqlite+aiosqlite:///./x.db"


def test_sqlite_fallback_without_env(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    s = Settings(_env_file=None)
    # No DATABASE_URL and no explicit POSTGRES_* -> SQLite fallback,
    # unless the developer shell exports POSTGRES_* (then Postgres wins).
    if not any(k.startswith("POSTGRES_") for k in os.environ):
        assert s.database_type == "sqlite"
