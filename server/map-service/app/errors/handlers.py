from fastapi import Request, FastAPI
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.errors.exceptions import MapServiceException
from app.utils.logger import logger


def register_exception_handlers(app: FastAPI) -> None:
    """Registers global exception handlers with FastAPI application."""

    @app.exception_handler(MapServiceException)
    async def map_service_exception_handler(request: Request, exc: MapServiceException) -> JSONResponse:
        logger.warning(
            f"Domain Exception [{exc.code}] path={request.url.path} message='{exc.message}'"
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "path": request.url.path
                }
            }
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        logger.warning(f"Validation Error path={request.url.path} errors={exc.errors()}")
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": {
                    "code": "INVALID_REQUEST_PAYLOAD",
                    "message": "Malformed request parameters or body",
                    "details": exc.errors(),
                    "path": request.url.path
                }
            }
        )

    @app.exception_handler(Exception)
    async def global_unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.error(f"Unhandled Internal Error path={request.url.path} exc={str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred within the Map Service",
                    "path": request.url.path
                }
            }
        )
