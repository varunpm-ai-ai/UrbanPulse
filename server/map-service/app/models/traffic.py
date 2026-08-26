from dataclasses import dataclass
from typing import Optional, Any


@dataclass
class TrafficFlowModel:
    """Internal domain model for traffic flow measurements on a road segment."""
    edge_u: int
    edge_v: int
    current_speed_kmh: float
    free_flow_speed_kmh: float
    current_travel_time_seconds: float
    free_flow_travel_time_seconds: float
    congestion_level: float
    confidence: float
    updated_at: str


@dataclass
class TrafficIncidentModel:
    """Internal domain model for real-time traffic incidents."""
    incident_id: str
    incident_type: str
    severity: int
    description: str
    latitude: float
    longitude: float
    is_road_closed: bool
    delay_seconds: float
    affected_road_name: Optional[str]
    geometry_geojson: Optional[Any]
    start_time: Optional[str]
    end_time: Optional[str]
