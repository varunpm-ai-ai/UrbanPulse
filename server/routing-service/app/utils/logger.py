"""
Structured logging module for tracing request IDs and multi-tenant context.
"""
import logging
import sys
from app.config.settings import settings


def get_logger(name: str = "UrbanPulse-Routing") -> logging.Logger:
    logger_inst = logging.getLogger(name)
    if not logger_inst.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = logging.Formatter(
            fmt="%(asctime)s [%(levelname)s] [%(name)s] [Tenant:%(tenant_id)s] [ReqID:%(request_id)s]: %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S"
        )
        handler.setFormatter(formatter)
        logger_inst.addHandler(handler)
        logger_inst.setLevel(getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO))
    return logger_inst


class ContextAdapter(logging.LoggerAdapter):
    """Adapter to inject tenant_id and request_id into log records."""
    def process(self, msg, kwargs):
        extra = kwargs.get("extra", {})
        tenant_id = extra.get("tenant_id", "system")
        request_id = extra.get("request_id", "none")
        kwargs["extra"] = {"tenant_id": tenant_id, "request_id": request_id}
        return msg, kwargs


logger = ContextAdapter(get_logger(), {"tenant_id": "system", "request_id": "none"})
