from typing import List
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


settings = Settings()
