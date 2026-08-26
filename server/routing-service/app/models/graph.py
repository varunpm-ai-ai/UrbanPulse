"""
Domain models for graph representations, nodes, and edges.
"""
from typing import Dict, Any, Optional, List
from pydantic import BaseModel, Field


class NodeData(BaseModel):
    """Road network vertex (intersection or endpoint)."""
    id: str
    lat: float
    lon: float
    elevation_meters: float = 0.0
    tags: Dict[str, Any] = Field(default_factory=dict)


class EdgeData(BaseModel):
    """Road network edge with semantic and traffic metadata."""
    u: str
    v: str
    distance_meters: float
    speed_limit_kmh: float = 30.0
    current_speed_kmh: float = 30.0
    congestion_factor: float = 0.0  # 0.0 (clear) to 1.0 (gridlock)
    road_width_meters: float = 6.0
    road_type: str = "residential"  # primary, secondary, residential, cycleway, highway
    bike_lane: str = "none"  # none, separated, painted, shared
    surface_type: str = "asphalt"  # asphalt, paved, unpaved, cobblestone, gravel
    traffic_signals_count: int = 0
    is_roundabout: bool = False
    is_construction: bool = False
    incident_count: int = 0
    is_closed: bool = False
    is_residential: bool = True
    turn_restriction: bool = False
    is_one_way: bool = False
    is_bridge: bool = False
    is_tunnel: bool = False


class PathResult(BaseModel):
    """Output from Modified A* search algorithm execution."""
    nodes: List[str]
    edges: List[EdgeData]
    total_cost: float
    total_distance_meters: float
    total_duration_seconds: float
    nodes_expanded: int
    execution_time_ms: float
