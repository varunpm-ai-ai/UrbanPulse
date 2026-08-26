import json
from typing import Optional, Any
from app.config.settings import settings
from app.utils.logger import logger


class RedisCacheInterface:
    """
    Prepared Redis Cache Interface.
    Acts as a wrapper for external distributed caching (e.g. traffic cache, spatial queries).
    If Redis is disabled or unavailable, degrades gracefully to in-memory operations.
    """

    def __init__(self, redis_url: str = settings.REDIS_URL, enabled: bool = settings.REDIS_ENABLED):
        self.redis_url = redis_url
        self.enabled = enabled
        self._client: Optional[Any] = None
        self._local_fallback_store = {}

    async def connect(self) -> None:
        """Initialize Redis connection pool if enabled."""
        if not self.enabled:
            logger.info("Redis interface is disabled. Running in local fallback mode.")
            return

        try:
            import redis.asyncio as aioredis
            self._client = aioredis.from_url(self.redis_url, encoding="utf-8", decode_responses=True)
            await self._client.ping()
            logger.info(f"Connected successfully to Redis at {self.redis_url}")
        except Exception as e:
            logger.warning(f"Failed to connect to Redis ({str(e)}). Falling back to in-memory fallback store.")
            self._client = None

    async def get(self, key: str) -> Optional[str]:
        """Get string value by key."""
        if self._client:
            try:
                return await self._client.get(key)
            except Exception as e:
                logger.error(f"Redis GET error for key '{key}': {str(e)}")

        return self._local_fallback_store.get(key)

    async def set(self, key: str, value: str, ttl_seconds: Optional[int] = None) -> bool:
        """Set string value by key with optional TTL."""
        if self._client:
            try:
                if ttl_seconds:
                    await self._client.setex(key, ttl_seconds, value)
                else:
                    await self._client.set(key, value)
                return True
            except Exception as e:
                logger.error(f"Redis SET error for key '{key}': {str(e)}")

        self._local_fallback_store[key] = value
        return True

    async def close(self) -> None:
        """Close connection cleanly."""
        if self._client:
            await self._client.close()
            logger.info("Redis client connection closed.")


redis_cache_interface = RedisCacheInterface()
