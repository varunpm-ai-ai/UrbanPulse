from typing import List, Optional
from fastapi import APIRouter, Query
from app.schemas.common import ApiResponse
from app.schemas.traffic import TrafficFlowSchema, TrafficIncidentSchema
from app.services.traffic_service import traffic_service

router = APIRouter(tags=["Traffic Intelligence"])


@router.get("/traffic", response_model=ApiResponse[dict])
async def get_traffic(
    latitude: float = Query(..., ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(..., ge=-180.0, le=180.0, description="Longitude coordinate")
):
    """
    Get real-time TomTom traffic flow speeds, congestion level, and travel times at nearest road segment.
    """
    traffic_data = await traffic_service.get_traffic_at_location(latitude, longitude)
    return ApiResponse(success=True, data=traffic_data)


@router.get("/incidents", response_model=ApiResponse[List[TrafficIncidentSchema]])
async def get_incidents(
    min_lat: float = Query(..., ge=-90.0, le=90.0, description="Minimum latitude (South)"),
    min_lon: float = Query(..., ge=-180.0, le=180.0, description="Minimum longitude (West)"),
    max_lat: float = Query(..., ge=-90.0, le=90.0, description="Maximum latitude (North)"),
    max_lon: float = Query(..., ge=-180.0, le=180.0, description="Maximum longitude (East)")
):
    """
    Get real-time traffic incidents, accidents, road works, and closures within a bounding box.
    """
    incidents = await traffic_service.get_incidents_in_area(min_lat, min_lon, max_lat, max_lon)

    incident_schemas = [
        TrafficIncidentSchema(
            incident_id=inc.incident_id,
            incident_type=inc.incident_type,
            severity=inc.severity,
            description=inc.description,
            location={"latitude": inc.latitude, "longitude": inc.longitude},
            is_road_closed=inc.is_road_closed,
            delay_seconds=inc.delay_seconds,
            affected_road_name=inc.affected_road_name,
            geometry=inc.geometry_geojson,
            start_time=inc.start_time,
            end_time=inc.end_time
        )
        for inc in incidents
    ]

    return ApiResponse(success=True, data=incident_schemas)
