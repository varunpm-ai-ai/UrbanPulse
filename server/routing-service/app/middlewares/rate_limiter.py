"""
In-Memory Rate Limiting Middleware.
"""
import time
from typing import Dict, Tuple
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse
from app.config.settings import settings
from app.errors.exceptions import RateLimitExceededException


class RateLimiterMiddleware(BaseHTTPMiddleware):
    """Simple sliding window rate limiter per client IP."""

    def __init__(self, app, max_requests: int = settings.RATE_LIMIT_REQUESTS_PER_MINUTE, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._history: Dict[str, list] = {}

    async def dispatch(self, request: Request, call_next):
        # Skip health check from rate limiting
        if request.url.path == "/health":
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        now = time.time()

        if client_ip not in self._history:
            self._history[client_ip] = []

        # Filter out timestamps outside current window
        self._history[client_ip] = [t for t in self._history[client_ip] if now - t < self.window_seconds]

        if len(self._history[client_ip]) >= self.max_requests:
            return JSONResponse(
                status_code=429,
                content={
                    "code": "RATE_LIMIT_EXCEEDED",
                    "message": "Rate limit exceeded. Please try again later.",
                    "request_id": getattr(request.state, "request_id", None)
                }
            )

        self._history[client_ip].append(now)
        return await call_next(request)
