"""
App settings definition using Pydantic.
Configurable, non-hardcoded environment settings with fallback.
"""
import os
from typing import Optional
from pydantic import BaseModel

try:
    from pydantic_settings import BaseSettings
except ImportError:
    # Fallback to BaseModel loading from os.environ
    class BaseSettings(BaseModel):
        def __init__(self, **kwargs):
            env_kwargs = {}
            for field in self.model_fields.keys():
                if field in os.environ:
                    val = os.environ[field]
                    # Simple type casting
                    field_type = self.model_fields[field].annotation
                    if field_type == int:
                        val = int(val)
                    elif field_type == float:
                        val = float(val)
                    elif field_type == bool:
                        val = val.lower() in ("true", "1", "yes")
                    env_kwargs[field] = val
            env_kwargs.update(kwargs)
            super().__init__(**env_kwargs)


class Settings(BaseSettings):
    APP_ENV: str = "development"
    APP_NAME: str = "UrbanPulse-Routing-Service"
    APP_PORT: int = 8002
    LOG_LEVEL: str = "INFO"

    # Map Service Integration
    MAP_SERVICE_URL: str = "http://localhost:8001"
    MAP_SERVICE_TIMEOUT_SECONDS: float = 5.0

    # Cache
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_DB: int = 0
    REDIS_PASSWORD: Optional[str] = None
    CACHE_ENABLED: bool = True
    CACHE_TTL_SECONDS: int = 3600

    # Routing Defaults
    DEFAULT_MAX_SEARCH_NODES: int = 10000
    DEFAULT_HEURISTIC_WEIGHT: float = 1.0
    DEFAULT_BIKE_AVERAGE_SPEED_KMH: float = 18.0

    # Security & Limits
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 120


settings = Settings()
