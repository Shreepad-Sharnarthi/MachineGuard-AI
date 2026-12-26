from typing import List, Optional
import re
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    APP_NAME: str = "MachineGuard AI"
    APP_VERSION: str = "1.0.0"

    # Network / Ports (Backend: 8002, Frontend: 5177)
    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8002
    API_V1_PREFIX: str = "/api/v1"
    CORS_ORIGINS: List[str] = [
        "http://localhost:5177",
        "http://127.0.0.1:5177",
        "http://0.0.0.0:5177",
    ]

    # PostgreSQL Database Configuration
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_DB: str = "machineguard_db"

    # Optional direct connection URL override (e.g. for cloud/docker environments)
    DATABASE_URL: Optional[str] = None

    # Connection Pool Settings
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20
    DB_POOL_TIMEOUT: int = 30
    DB_CONNECT_TIMEOUT: int = 5  # Seconds before connection probe times out

    @property
    def async_database_url(self) -> str:
        """Async connection URL.

        DATABASE_URL wins (postgres:// and postgresql:// are adapted to
        asyncpg, sqlite:// to aiosqlite). Explicit POSTGRES_* settings
        build a PostgreSQL URL. With neither, fall back to a local
        SQLite file so the free-tier demo persists without a DB server.
        """
        if self.DATABASE_URL:
            url = self.DATABASE_URL
            if url.startswith("postgres://"):
                return "postgresql+asyncpg://" + url[len("postgres://"):]
            if url.startswith("postgresql://"):
                return "postgresql+asyncpg://" + url[len("postgresql://"):]
            if url.startswith("sqlite://"):
                return "sqlite+aiosqlite://" + url[len("sqlite://"):]
            return url
        if self.model_fields_set & {"POSTGRES_USER", "POSTGRES_PASSWORD",
                                     "POSTGRES_HOST", "POSTGRES_PORT",
                                     "POSTGRES_DB"}:
            return (
                f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
                f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
            )
        return "sqlite+aiosqlite:///./machineguard.db"

    @property
    def database_type(self) -> str:
        return "postgresql" if "postgresql" in self.async_database_url else "sqlite"

    @property
    def sync_database_url(self) -> str:
        """Returns synchronous connection URL for Alembic migrations."""
        url = self.async_database_url
        if "+asyncpg" in url:
            return url.replace("+asyncpg", "")
        if "+aiosqlite" in url:
            return url.replace("+aiosqlite", "")
        return url

    @property
    def masked_database_url(self) -> str:
        """Returns database URL with sensitive credentials masked for safe logging."""
        url = self.async_database_url
        # Redact :password@ with :****@ without matching protocol slashes/colons
        return re.sub(r":([^:@/]+)@", r":****@", url)


settings = Settings()
