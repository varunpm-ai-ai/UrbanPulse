"""
Prepared Redis Cache Interface.
Falls back gracefully to InMemoryCache if Redis host is offline or connection fails.
"""
from typing import Optional, Any
from app.cache.base_cache import BaseCache
from app.cache.memory_cache import InMemoryCache
from app.config.settings import settings
from app.utils.logger import logger


class RedisCacheInterface(BaseCache):
    """Prepared Redis Cache client wrapper."""

    def __init__(self):
        self._fallback_cache = InMemoryCache()
        self._redis_client = None
        self._connect()

    def _connect(self):
        try:
            import redis
            self._redis_client = redis.Redis(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                db=settings.REDIS_DB,
                password=settings.REDIS_PASSWORD or None,
                socket_timeout=1.0
            )
            self._redis_client.ping()
            logger.info("Connected to Redis cache server successfully.")
        except Exception as e:
            logger.warning(f"Redis cache connection unavailable ({str(e)}). Falling back to InMemoryCache.")
            self._redis_client = None

    def get(self, key: str) -> Optional[Any]:
        if self._redis_client:
            try:
                val = self._redis_client.get(key)
                return val.decode("utf-8") if val else None
            except Exception:
                pass
        return self._fallback_cache.get(key)

    def set(self, key: str, value: Any, ttl_seconds: int = settings.CACHE_TTL_SECONDS) -> bool:
        if self._redis_client:
            try:
                str_val = str(value)
                self._redis_client.setex(key, ttl_seconds, str_val)
                return True
            except Exception:
                pass
        return self._fallback_cache.set(key, value, ttl_seconds)

    def delete(self, key: str) -> bool:
        if self._redis_client:
            try:
                self._redis_client.delete(key)
                return True
            except Exception:
                pass
        return self._fallback_cache.delete(key)


route_cache_provider = RedisCacheInterface()
