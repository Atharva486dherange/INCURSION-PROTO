"""Typed application settings loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from os import environ
from urllib.parse import quote, urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV_PATH = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    """Configuration for the NagrikSetu modular monolith API."""

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_ENV_PATH), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    app_name: str = Field(default="NagrikSetu", alias="APP_NAME")
    app_env: str = Field(default="development", alias="APP_ENV")
    app_version: str = Field(default="0.1.0", alias="APP_VERSION")
    api_host: str = Field(default="127.0.0.1", alias="API_HOST")
    api_port: int = Field(default=8000, alias="API_PORT")
    cors_origins: str | None = Field(default=None, alias="CORS_ORIGINS")
    database_url: str = Field(default="", alias="DATABASE_URL", repr=False)
    ai_enabled: bool = Field(default=False, alias="AI_ENABLED")
    llm_provider: str = Field(default="none", alias="LLM_PROVIDER")

    @model_validator(mode="after")
    def database_required(self):
        if not self.database_url:
            if self.app_env != "development":
                raise ValueError("Configure DATABASE_URL or the Compose database settings")
            self.database_url = "sqlite:///./nagriksetu-demo.sqlite"
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        if self.cors_origins is None:
            return ["http://localhost:5173", "http://127.0.0.1:5173"] if self.app_env == "development" else []
        origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
        for origin in origins:
            url = urlsplit(origin)
            local = url.hostname in {"localhost", "127.0.0.1", "::1"}
            if (not url.hostname or url.username is not None or "*" in origin
                    or origin != f"{url.scheme}://{url.netloc}"
                    or not (url.scheme == "https" or (local and url.scheme == "http"))):
                raise ValueError("CORS_ORIGINS requires exact HTTPS origins or local development origins")
        return origins


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    if (host := environ.get("POSTGRES_HOST")) and not environ.get("DATABASE_URL"):
        if not environ.get("POSTGRES_PASSWORD"):
            raise ValueError("POSTGRES_PASSWORD is required")
        user = quote(environ["POSTGRES_USER"], safe="")
        password = quote(environ["POSTGRES_PASSWORD"], safe="")
        database = quote(environ["POSTGRES_DB"], safe="")
        return Settings(DATABASE_URL=f"postgresql+psycopg://{user}:{password}@{host}:5432/{database}")
    return Settings()
