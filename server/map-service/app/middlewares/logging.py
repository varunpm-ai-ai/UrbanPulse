import time
import uuid
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from app.utils.logger import logger


class StructuredLoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware for logging incoming requests and responses with request correlation IDs
    and execution latency tracking.
    """

    async def dispatch(self, request: Request, call_next):
        request_id = request.headers.get("x-request-id", str(uuid.uuid4()))
        tenant_id = getattr(request.state, "tenant_id", "default_tenant")
        start_time = time.time()

        logger.info(
            f"--> [REQ] {request.method} {request.url.path} "
            f"req_id={request_id} tenant_id={tenant_id} client={request.client.host if request.client else 'unknown'}"
        )

        try:
            response = await call_next(request)
            process_time_ms = round((time.time() - start_time) * 1000, 2)
            logger.info(
                f"<-- [RES] {request.method} {request.url.path} status={response.status_code} "
                f"duration={process_time_ms}ms req_id={request_id}"
            )
            response.headers["x-request-id"] = request_id
            response.headers["x-response-time-ms"] = str(process_time_ms)
            return response
        except Exception as exc:
            process_time_ms = round((time.time() - start_time) * 1000, 2)
            logger.error(
                f"x-- [ERR] {request.method} {request.url.path} duration={process_time_ms}ms "
                f"req_id={request_id} err={str(exc)}"
            )
            raise exc
