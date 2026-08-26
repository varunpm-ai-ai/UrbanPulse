from typing import Dict, Any, List, Optional
from app.traffic.service import traffic_ingestion_service
from app.services.map_service import map_service
from app.validators.coordinates import validate_lat_lon, validate_bbox
from app.models.traffic import TrafficFlowModel, TrafficIncidentModel


class TrafficService:
    """
    Traffic Intelligence Query Service.
    Serves traffic speeds, travel time degradation, and incident reports to upstream services.
    """

    async def get_traffic_at_location(self, latitude: float, longitude: float) -> Dict[str, Any]:
        """
        Get traffic flow speed and congestion level for nearest road edge to location.
        """
        validate_lat_lon(latitude, longitude)
        road, dist = map_service.find_nearest_edge(latitude, longitude)

        flow: TrafficFlowModel = await traffic_ingestion_service.get_edge_traffic_flow(
            u=road.u, v=road.v, lat=latitude, lon=longitude
        )

        return {
            "road_name": road.name or "Unnamed Road",
            "u": road.u,
            "v": road.v,
            "distance_to_road_meters": dist,
            "current_speed_kmh": flow.current_speed_kmh,
            "free_flow_speed_kmh": flow.free_flow_speed_kmh,
            "congestion_level": flow.congestion_level,
            "current_travel_time_seconds": flow.current_travel_time_seconds,
            "free_flow_travel_time_seconds": flow.free_flow_travel_time_seconds,
            "updated_at": flow.updated_at
        }

    async def get_incidents_in_area(
        self, min_lat: float, min_lon: float, max_lat: float, max_lon: float
    ) -> List[TrafficIncidentModel]:
        """
        Get list of traffic incidents and road closures inside bounding box.
        """
        validate_bbox(min_lat, min_lon, max_lat, max_lon)
        return await traffic_ingestion_service.get_bounding_box_incidents(min_lat, min_lon, max_lat, max_lon)


traffic_service = TrafficService()
