from fastapi import APIRouter, Query
from app.schemas.common import ApiResponse
from app.schemas.graph import GraphVersionSchema, GraphStatisticsSchema
from app.services.map_service import map_service
from app.graph.manager import graph_manager

router = APIRouter(prefix="/graph", tags=["Graph Management"])


@router.get("/version", response_model=ApiResponse[GraphVersionSchema])
async def get_graph_version():
    """
    Get active road graph version hash, loaded timestamp, region, node count, and edge count.
    """
    version_data = map_service.get_version()
    return ApiResponse(success=True, data=version_data)


@router.get("/statistics", response_model=ApiResponse[GraphStatisticsSchema])
async def get_graph_statistics():
    """
    Get statistical metrics of the road network graph including road length, intersection counts,
    and highway classification breakdown.
    """
    stats_data = map_service.get_statistics()
    return ApiResponse(success=True, data=stats_data)


@router.post("/reload", response_model=ApiResponse[dict])
async def reload_graph(
    region: str = Query("Bangalore, India", description="Target region name"),
    force_redownload: bool = Query(False, description="Force fresh download from OpenStreetMap")
):
    """
    Hot-reload road graph without restarting the service instance.
    Generates a new graph version and updates spatial indices in memory seamlessly.
    """
    new_version_id = graph_manager.reload_graph(region=region, force_redownload=force_redownload)
    return ApiResponse(
        success=True,
        data={
            "message": "Graph reloaded successfully",
            "active_version": new_version_id,
            "region": region
        }
    )
