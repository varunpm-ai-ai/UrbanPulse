import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application Settings for Map Service using Pydantic Settings management.
    Reads environment variables and provides structured strongly-typed access.
    """
    APP_NAME: str = "UrbanPulse Map Service"
    APP_ENV: str = "development"
    LOG_LEVEL: str = "INFO"
    DEBUG: bool = False
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Geographic Region & OpenStreetMap Config
    MAP_REGION: str = "Bangalore, India"
    OSM_DATA_PATH: Path = Path("./data/osm")
    GRAPH_CACHE_PATH: Path = Path("./data/cache/graph.gpickle")
    GRAPH_AUTO_LOAD: bool = True
    NETWORK_TYPE: str = "bike"

    # TomTom Traffic API Integration
    TOMTOM_API_KEY: str = ""
    TOMTOM_BASE_URL: str = "https://api.tomtom.com/traffic/services/4"
    TRAFFIC_REFRESH_INTERVAL_SECONDS: int = 300
    TRAFFIC_CACHE_TTL_SECONDS: int = 300

    # Cache Configuration
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_ENABLED: bool = False

    # Security & Limits
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 120

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    def ensure_directories(self) -> None:
        """Create necessary local directories for data caching if missing."""
        self.OSM_DATA_PATH.mkdir(parents=True, exist_ok=True)
        self.GRAPH_CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_directories()
