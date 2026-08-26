"""
UrbanPulse Routing Service - Main Entrypoint.
Production-grade FastAPI application powering intelligent bike routing, pathfinding, and navigation.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.routers.routing_router import router as routing_router
from app.middlewares.request_id import RequestTracingMiddleware
from app.middlewares.rate_limiter import RateLimiterMiddleware
from app.middlewares.error_handler import register_error_handlers
from app.utils.logger import logger

app = FastAPI(
    title="UrbanPulse Routing Service",
    description="Multi-tenant intelligent bike routing engine powering optimal pathfinding, dynamic cost evaluation, ETA calculation, turn-by-turn navigation, and polyline generation.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middlewares
app.add_middleware(RequestTracingMiddleware)
app.add_middleware(RateLimiterMiddleware)

# Error Handlers
register_error_handlers(app)

# Register API Routers
app.include_router(routing_router)


@app.on_event("startup")
async def startup_event():
    logger.info(f"Started {settings.APP_NAME} in environment '{settings.APP_ENV}' on port {settings.APP_PORT}.")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info(f"Shutting down {settings.APP_NAME}.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=settings.APP_PORT, reload=True)
