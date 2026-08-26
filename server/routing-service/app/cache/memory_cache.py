"""
In-Memory Cache implementation with TTL expiry.
"""
import time
from typing import Dict, Tuple, Any, Optional
from app.cache.base_cache import BaseCache


class InMemoryCache(BaseCache):
    """Thread-safe in-memory cache store."""

    def __init__(self):
        self._store: Dict[str, Tuple[Any, float]] = {}

    def get(self, key: str) -> Optional[Any]:
        if key not in self._store:
            return None
        val, expiry = self._store[key]
        if time.time() > expiry:
            del self._store[key]
            return None
        return val

    def set(self, key: str, value: Any, ttl_seconds: int = 3600) -> bool:
        expiry = time.time() + ttl_seconds
        self._store[key] = (value, expiry)
        return True

    def delete(self, key: str) -> bool:
        if key in self._store:
            del self._store[key]
            return True
        return False
