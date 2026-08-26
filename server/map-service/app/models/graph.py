from dataclasses import dataclass, field
from typing import Optional, Dict, Any, List
from shapely.geometry import LineString


@dataclass
class GraphNodeModel:
    """Internal domain model representing a road network node."""
    node_id: int
    latitude: float
    longitude: float
    is_intersection: bool = False
    street_count: int = 1
    elevation_meters: Optional[float] = None
    tags: Dict[str, Any] = field(default_factory=dict)


@dataclass
class GraphEdgeModel:
    """Internal domain model representing a directed road segment."""
    u: int
    v: int
    key: int
    osmid: Any
    name: Optional[str]
    highway: str
    length_meters: float
    bearing_degrees: float
    geometry: LineString
    attributes: Dict[str, Any] = field(default_factory=dict)


@dataclass
class GraphMetadataModel:
    """Internal domain model representing graph version and bounding details."""
    version_id: str
    region: str
    loaded_at: str
    node_count: int
    edge_count: int
    min_lat: float
    min_lon: float
    max_lat: float
    max_lon: float
    crs: str = "EPSG:4326"
