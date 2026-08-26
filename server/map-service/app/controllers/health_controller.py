from fastapi import APIRouter, Request
from app.schemas.common import ApiResponse
from app.cache.memory import memory_graph_cache
from app.config.settings import settings

router = APIRouter(tags=["Health & Status"])


@router.get("/health", response_model=ApiResponse[dict])
async def health_check():
    """
    Service Liveness and Readiness Probe Endpoint.
    """
    is_loaded = memory_graph_cache.is_loaded()
    status_str = "HEALTHY" if is_loaded else "INITIALIZING"

    return ApiResponse(
        success=True,
        data={
            "status": status_str,
            "service": settings.APP_NAME,
            "environment": settings.APP_ENV,
            "graph_loaded": is_loaded
        }
    )


@router.get("/map/status", response_model=ApiResponse[dict])
async def map_status():
    """
    Detailed Map Service Operational Status Endpoint.
    Returns memory usage, graph metadata, region info, and component status.
    """
    is_loaded = memory_graph_cache.is_loaded()
    metadata = memory_graph_cache.get_metadata() if is_loaded else None

    return ApiResponse(
        success=True,
        data={
            "region": settings.MAP_REGION,
            "network_type": settings.NETWORK_TYPE,
            "graph_loaded": is_loaded,
            "active_version": metadata.version_id if metadata else None,
            "loaded_at": metadata.loaded_at if metadata else None,
            "total_nodes": metadata.node_count if metadata else 0,
            "total_edges": metadata.edge_count if metadata else 0,
            "redis_enabled": settings.REDIS_ENABLED,
            "tomtom_api_configured": bool(settings.TOMTOM_API_KEY)
        }
    )
