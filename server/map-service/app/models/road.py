from dataclasses import dataclass, field
from typing import Optional, Any, List


@dataclass
class RoadAttributeModel:
    """Internal domain model for complete road classification and attributes."""
    u: int
    v: int
    osmid: Any
    name: Optional[str]
    road_type: str
    lane_count: int
    road_width_meters: Optional[float]
    surface_type: str
    speed_limit_kmh: Optional[float]
    is_one_way: bool
    is_roundabout: bool
    is_bridge: bool
    is_tunnel: bool
    has_bike_lane: bool
    length_meters: float
    bearing_degrees: float
    turn_restrictions: List[Any] = field(default_factory=list)
