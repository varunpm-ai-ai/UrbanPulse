"""
Global Exception Handler module.
Registers exception handlers with FastAPI to return clean, standardized error payloads.
"""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.errors.exceptions import RoutingException
from app.utils.logger import logger


def register_error_handlers(app: FastAPI):
    """Registers domain and global exception handlers."""

    @app.exception_handler(RoutingException)
    async def routing_exception_handler(request: Request, exc: RoutingException):
        req_id = getattr(request.state, "request_id", "none")
        logger.error(f"Routing Exception [{exc.code}]: {exc.message}")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "code": exc.code,
                "message": exc.message,
                "request_id": req_id
            }
        )

    @app.exception_handler(Exception)
    async def uncaught_exception_handler(request: Request, exc: Exception):
        req_id = getattr(request.state, "request_id", "none")
        logger.error(f"Uncaught Internal Exception: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred within the Routing Service.",
                "request_id": req_id
            }
        )
