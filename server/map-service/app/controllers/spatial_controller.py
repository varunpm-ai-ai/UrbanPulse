from typing import Optional, List
from fastapi import APIRouter, Query
from app.schemas.common import ApiResponse
from app.schemas.graph import NodeSchema, EdgeSchema
from app.schemas.road import RoadMetadataSchema
from app.services.map_service import map_service
from app.services.geocoding_service import geocoding_service

router = APIRouter(tags=["Geospatial Features"])


@router.get("/nearest-node", response_model=ApiResponse[NodeSchema])
async def get_nearest_node(
    latitude: float = Query(..., ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(..., ge=-180.0, le=180.0, description="Longitude coordinate")
):
    """
    Spatial lookup for nearest road network node to a given coordinate point.
    """
    node_model, dist_meters = map_service.find_nearest_node(latitude, longitude)

    node_data = NodeSchema(
        node_id=node_model.node_id,
        location={"latitude": node_model.latitude, "longitude": node_model.longitude},
        is_intersection=node_model.is_intersection,
        street_count=node_model.street_count,
        elevation_meters=node_model.elevation_meters,
        distance_meters=dist_meters
    )
    return ApiResponse(success=True, data=node_data)


@router.get("/nearest-edge", response_model=ApiResponse[RoadMetadataSchema])
async def get_nearest_edge(
    latitude: float = Query(..., ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(..., ge=-180.0, le=180.0, description="Longitude coordinate")
):
    """
    Spatial lookup for nearest road segment edge to a given coordinate point.
    """
    road_model, dist_meters = map_service.find_nearest_edge(latitude, longitude)
    road_details = map_service.get_road_details(road_model.u, road_model.v)

    road_data = RoadMetadataSchema(**road_details)
    return ApiResponse(success=True, data=road_data)


@router.get("/road", response_model=ApiResponse[RoadMetadataSchema])
async def get_road_metadata(
    u: int = Query(..., description="Source node ID"),
    v: int = Query(..., description="Target node ID"),
    key: int = Query(0, description="Edge index key")
):
    """
    Lookup complete road attributes, classification, lane count, surface, speed limit, and geometry by edge node IDs.
    """
    road_details = map_service.get_road_details(u, v, key)
    road_data = RoadMetadataSchema(**road_details)
    return ApiResponse(success=True, data=road_data)


@router.get("/geocode/reverse", response_model=ApiResponse[dict])
async def reverse_geocode(
    latitude: float = Query(..., ge=-90.0, le=90.0),
    longitude: float = Query(..., ge=-180.0, le=180.0)
):
    """
    Reverse geocode coordinate point to nearest street segment address details.
    """
    geocode_result = geocoding_service.reverse_geocode(latitude, longitude)
    return ApiResponse(success=True, data=geocode_result)


@router.get("/geocode/forward", response_model=ApiResponse[List[dict]])
async def forward_geocode(
    query: str = Query(..., min_length=2, description="Place or address query string")
):
    """
    Forward geocode search query string into geographic coordinate candidates.
    """
    results = geocoding_service.forward_geocode(query)
    return ApiResponse(success=True, data=results)
