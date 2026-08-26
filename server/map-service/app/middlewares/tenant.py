from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from app.utils.logger import logger


class TenantHeaderMiddleware(BaseHTTPMiddleware):
    """
    Extracts tenant identification ('x-tenant-id' header) passed from API Gateway or upstream services.
    Attaches `tenant_id` to request state for audit logs and context propagation.
    The Map Service itself does NOT perform tenant isolation logic, but logs/audits requests per tenant.
    """

    async def dispatch(self, request: Request, call_next):
        tenant_id = request.headers.get("x-tenant-id", "default_tenant")
        request.state.tenant_id = tenant_id

        # Attach tenant ID to request state
        response = await call_next(request)
        response.headers["x-tenant-id"] = tenant_id
        return response
