from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.utils.logger import logger
from app.errors.handlers import register_exception_handlers
from app.middlewares import TenantHeaderMiddleware, RateLimiterMiddleware, StructuredLoggingMiddleware
from app.controllers import health_router, graph_router, spatial_router, traffic_router
from app.graph.manager import graph_manager
from app.cache.redis import redis_cache_interface
from app.traffic.scheduler import traffic_refresh_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application Lifespan Context Manager.
    Handles startup graph initialization, background traffic scheduler launch,
    and shutdown resource cleanup.
    """
    logger.info(f"Starting {settings.APP_NAME} in environment '{settings.APP_ENV}'...")

    # 1. Connect to Redis cache interface (if enabled)
    await redis_cache_interface.connect()

    # 2. Initialize Road Graph if configured to auto-load
    if settings.GRAPH_AUTO_LOAD:
        try:
            graph_manager.initialize(region=settings.MAP_REGION, network_type=settings.NETWORK_TYPE)
        except Exception as e:
            logger.error(f"Failed to auto-load graph on startup: {str(e)}. App starting in uninitialized mode.")

    # 3. Start background traffic auto-refresh task
    traffic_refresh_scheduler.start()

    logger.info("App startup complete. Ready to handle GIS queries.")
    yield

    # Shutdown sequence
    logger.info("Shutting down Map Service...")
    traffic_refresh_scheduler.stop()
    await redis_cache_interface.close()
    logger.info("Shutdown sequence completed cleanly.")


def create_app() -> FastAPI:
    """FastAPI Application Factory."""
    app = FastAPI(
        title="UrbanPulse Map Service",
        description=(
            "Geographic Information System (GIS) and Map Intelligence Service for UrbanPulse platform. "
            "Responsible for road graph management, OpenStreetMap processing, spatial indexing, "
            "road metadata, and TomTom traffic ingestion. Strictly contains NO routing logic."
        ),
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # 1. Setup CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # 2. Register Custom Middlewares (Order: RateLimit -> Tenant -> Logging)
    app.add_middleware(RateLimiterMiddleware)
    app.add_middleware(TenantHeaderMiddleware)
    app.add_middleware(StructuredLoggingMiddleware)

    # 3. Register Custom Exception Handlers
    register_exception_handlers(app)

    # 4. Include API Routers
    app.include_router(health_router)
    app.include_router(graph_router)
    app.include_router(spatial_router)
    app.include_router(traffic_router)

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
