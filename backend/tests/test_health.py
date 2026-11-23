import asyncio
import os
import sys

# Ensure backend root is on Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.api.v1.health import health_check, database_health_check
from app.main import root


def test_health_check_function():
    result = asyncio.run(health_check())
    assert result["status"] == "ok"
    assert result["app_name"] == "MachineGuard AI"
    assert "version" in result
    assert "timestamp" in result
    print("Health check function result:", result)


def test_database_health_check_function():
    """Verify /api/v1/health/database returns valid structured payload (200 or 503)."""
    result = asyncio.run(database_health_check())
    # Depending on whether PostgreSQL is currently active locally:
    if hasattr(result, "status_code"):
        assert result.status_code in (200, 503)
        print("Database health check status code:", result.status_code)
    else:
        assert result["status"] == "ok"
        print("Database health check result:", result)


def test_root_function():
    result = asyncio.run(root())
    assert "MachineGuard AI" in result["message"]
    assert result["health"] == "/api/v1/health"
    print("Root function result:", result)


if __name__ == "__main__":
    test_health_check_function()
    test_database_health_check_function()
    test_root_function()
    print("ALL HEALTH TESTS COMPLETED SUCCESSFULLY!")
