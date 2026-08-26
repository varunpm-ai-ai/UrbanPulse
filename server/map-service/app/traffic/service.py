import json
from typing import Dict, Any, List, Optional
from app.traffic.client import tomtom_traffic_client
from app.cache.redis import redis_cache_interface
from app.models.traffic import TrafficFlowModel, TrafficIncidentModel
from app.config.settings import settings
from app.utils.logger import logger


class TrafficIngestionService:
    """
    Service responsible for ingesting live traffic data from TomTom,
    caching responses, and serving real-time flow and incident status.
    """

    async def get_edge_traffic_flow(self, u: int, v: int, lat: float, lon: float) -> TrafficFlowModel:
        """Fetch and cache real-time traffic flow for a specific edge segment."""
        cache_key = f"traffic:flow:{u}:{v}"

        # 1. Try Cache First
        cached_val = await redis_cache_interface.get(cache_key)
        if cached_val:
            try:
                d = json.loads(cached_val)
                return TrafficFlowModel(edge_u=u, edge_v=v, **d)
            except Exception:
                pass

        # 2. Fetch from TomTom API Client
        raw_data = await tomtom_traffic_client.get_traffic_flow_segment(lat, lon)

        flow_model = TrafficFlowModel(
            edge_u=u,
            edge_v=v,
            current_speed_kmh=raw_data["current_speed_kmh"],
            free_flow_speed_kmh=raw_data["free_flow_speed_kmh"],
            current_travel_time_seconds=raw_data["current_travel_time_seconds"],
            free_flow_travel_time_seconds=raw_data["free_flow_travel_time_seconds"],
            congestion_level=raw_data["congestion_level"],
            confidence=raw_data["confidence"],
            updated_at=raw_data["updated_at"]
        )

        # 3. Cache response
        to_cache = {
            "current_speed_kmh": flow_model.current_speed_kmh,
            "free_flow_speed_kmh": flow_model.free_flow_speed_kmh,
            "current_travel_time_seconds": flow_model.current_travel_time_seconds,
            "free_flow_travel_time_seconds": flow_model.free_flow_travel_time_seconds,
            "congestion_level": flow_model.congestion_level,
            "confidence": flow_model.confidence,
            "updated_at": flow_model.updated_at
        }
        await redis_cache_interface.set(cache_key, json.dumps(to_cache), ttl_seconds=settings.TRAFFIC_CACHE_TTL_SECONDS)

        return flow_model

    async def get_bounding_box_incidents(
        self, min_lat: float, min_lon: float, max_lat: float, max_lon: float
    ) -> List[TrafficIncidentModel]:
        """Fetch real-time traffic incidents and road closures within bounding box."""
        raw_incidents = await tomtom_traffic_client.get_traffic_incidents_bbox(min_lat, min_lon, max_lat, max_lon)

        incidents = []
        for raw in raw_incidents:
            incidents.append(TrafficIncidentModel(
                incident_id=raw["incident_id"],
                incident_type=raw["incident_type"],
                severity=raw["severity"],
                description=raw["description"],
                latitude=raw["latitude"],
                longitude=raw["longitude"],
                is_road_closed=raw["is_road_closed"],
                delay_seconds=raw["delay_seconds"],
                affected_road_name=raw.get("affected_road_name"),
                geometry_geojson=raw.get("geometry_geojson"),
                start_time=raw.get("start_time"),
                end_time=raw.get("end_time")
            ))
        return incidents


traffic_ingestion_service = TrafficIngestionService()
