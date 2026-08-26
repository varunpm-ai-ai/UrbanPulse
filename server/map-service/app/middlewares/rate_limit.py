import time
from collections import defaultdict
from typing import Dict, List
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from app.config.settings import settings
from app.errors.exceptions import RateLimitExceededError


class RateLimiterMiddleware(BaseHTTPMiddleware):
    """
    In-memory Token Bucket / Sliding Window Rate Limiter Middleware.
    Tracks client requests by client IP address within a 60-second window.
    """

    def __init__(self, app, requests_per_minute: int = settings.RATE_LIMIT_REQUESTS_PER_MINUTE):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.request_history: Dict[str, List[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        # Exclude health check from rate limiting
        if request.url.path in ["/health", "/docs", "/openapi.json"]:
            return await call_next(request)

        client_ip = request.client.host if request.client else "127.0.0.1"
        now = time.time()
        window_start = now - 60.0

        # Clean old timestamps outside sliding 60s window
        timestamps = [ts for ts in self.request_history[client_ip] if ts > window_start]
        self.request_history[client_ip] = timestamps

        if len(timestamps) >= self.requests_per_minute:
            raise RateLimitExceededError(
                f"Rate limit exceeded. Maximum {self.requests_per_minute} requests per minute allowed."
            )

        self.request_history[client_ip].append(now)
        response = await call_next(request)
        return response
