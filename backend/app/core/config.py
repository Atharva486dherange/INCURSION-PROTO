"""Typed application settings loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from os import environ
from urllib.parse import quote

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV_PATH = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    """Configuration for the NagrikSetu modular monolith API."""

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_ENV_PATH), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = Field(default="NagrikSetu", alias="APP_NAME")
    app_env: str = Field(default="development", alias="APP_ENV")
    app_version: str = Field(default="0.1.0", alias="APP_VERSION")
    api_host: str = Field(default="0.0.0.0", alias="API_HOST")
    api_port: int = Field(default=8000, alias="API_PORT")
    cors_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ORIGINS",
    )

    database_url: str = Field(
        default="postgresql+psycopg://nagriksetu:nagriksetu_local_dev_only@localhost:5432/nagriksetu",
        alias="DATABASE_URL",
    )

    ai_enabled: bool = Field(default=False, alias="AI_ENABLED")
    llm_provider: str = Field(default="none", alias="LLM_PROVIDER")

    @property
    def cors_origin_list(self) -> list[str]:
        """Return parsed list of allowed CORS origins."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    if (host := environ.get("POSTGRES_HOST")) and not environ.get("DATABASE_URL"):
        user = quote(environ["POSTGRES_USER"], safe="")
        password = quote(environ["POSTGRES_PASSWORD"], safe="")
        database = quote(environ["POSTGRES_DB"], safe="")
        return Settings(DATABASE_URL=f"postgresql+psycopg://{user}:{password}@{host}:5432/{database}")
    return Settings()
