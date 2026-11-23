import asyncio
import os
import sys
import pytest
from unittest.mock import patch, AsyncMock

# Ensure backend root is on Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.config import Settings
from app.core.database import (
    Base,
    get_db,
    check_database_connection,
    sanitize_error_message,
)
from app.api.v1.health import health_check, database_health_check


def test_database_settings_url_construction():
    """Verify default PostgreSQL URL and credential masking."""
    s = Settings(
        POSTGRES_USER="testuser",
        POSTGRES_PASSWORD="secretpassword123",
        POSTGRES_HOST="db.internal",
        POSTGRES_PORT=5432,
        POSTGRES_DB="test_db",
    )
    assert s.async_database_url == "postgresql+asyncpg://testuser:secretpassword123@db.internal:5432/test_db"
    assert s.sync_database_url == "postgresql://testuser:secretpassword123@db.internal:5432/test_db"
    # Verify password masking
    assert "secretpassword123" not in s.masked_database_url
    assert "testuser:****@db.internal" in s.masked_database_url


def test_custom_database_url_override():
    """Verify DATABASE_URL override with postgresql:// adapt for asyncpg."""
    s = Settings(DATABASE_URL="postgresql://usr:pwd@remote:5432/mydb")
    assert s.async_database_url == "postgresql+asyncpg://usr:pwd@remote:5432/mydb"
    assert "pwd" not in s.masked_database_url


def test_sanitize_error_message_redacts_credentials():
    """Verify that credentials are completely stripped from error strings."""
    raw_error = Exception("Failed connecting to postgresql+asyncpg://admin:SuperSecretPass99!@localhost:5432/db")
    sanitized = sanitize_error_message(raw_error)
    assert "SuperSecretPass99!" not in sanitized
    assert "admin:****@localhost" in sanitized


def test_health_endpoint_basic():
    """Verify that the base health check continues to return HTTP 200."""
    res = asyncio.run(health_check())
    assert res["status"] == "ok"
    assert res["app_name"] == "MachineGuard AI"
    assert "version" in res
    assert "timestamp" in res


def test_database_health_check_connected():
    """Verify /api/v1/health/database returns HTTP 200 when database is reachable."""
    with patch("app.api.v1.health.check_database_connection", new_callable=AsyncMock) as mock_check:
        mock_check.return_value = (True, None)
        res = asyncio.run(database_health_check())
        assert res["status"] == "ok"
        assert res["database"] == "connected"
        assert "timestamp" in res


def test_database_health_check_disconnected_no_credential_leak():
    """Verify /api/v1/health/database returns HTTP 503 without leaking credentials when database is down."""
    with patch("app.api.v1.health.check_database_connection", new_callable=AsyncMock) as mock_check:
        mock_check.return_value = (False, "Database service unreachable: ConnectionRefusedError")
        res = asyncio.run(database_health_check())
        assert res.status_code == 503
        import json
        body = json.loads(res.body.decode("utf-8"))
        assert body["status"] == "unavailable"
        assert body["database"] == "disconnected"
        assert "password" not in str(body).lower()


def test_session_dependency_generator():
    """Verify get_db returns an async session generator."""
    import inspect
    assert inspect.isasyncgenfunction(get_db)


if __name__ == "__main__":
    test_database_settings_url_construction()
    test_custom_database_url_override()
    test_sanitize_error_message_redacts_credentials()
    test_health_endpoint_basic()
    test_database_health_check_connected()
    test_database_health_check_disconnected_no_credential_leak()
    test_session_dependency_generator()
    print("ALL DATABASE TESTS PASSED SUCCESSFULLY!")
