from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from app.schemas.spatial import CoordinateSchema, GeoJSONGeometrySchema


class GraphVersionSchema(BaseModel):
    version_id: str = Field(..., description="Unique graph hash / version identifier")
    region: str = Field(..., description="Geographic region name")
    loaded_at: str = Field(..., description="ISO 8601 timestamp of graph load")
    node_count: int = Field(..., description="Total nodes in graph")
    edge_count: int = Field(..., description="Total edges in graph")
    crs: str = Field(..., description="Coordinate Reference System (e.g. EPSG:4326)")


class GraphStatisticsSchema(BaseModel):
    region: str = Field(...)
    version_id: str = Field(...)
    total_nodes: int = Field(...)
    total_edges: int = Field(...)
    total_road_length_km: float = Field(...)
    intersection_count: int = Field(...)
    bbox: Dict[str, float] = Field(...)
    highway_breakdown: Dict[str, int] = Field(...)


class NodeSchema(BaseModel):
    node_id: int = Field(..., description="Unique OSM Node ID")
    location: CoordinateSchema = Field(..., description="Node geographic position")
    is_intersection: bool = Field(False, description="Flag indicating if node is a multi-road junction")
    street_count: int = Field(1, description="Number of connected street segments")
    elevation_meters: Optional[float] = Field(None, description="Elevation in meters if available")
    distance_meters: Optional[float] = Field(None, description="Distance from search query point in meters")


class EdgeSchema(BaseModel):
    u: int = Field(..., description="Source node ID")
    v: int = Field(..., description="Target node ID")
    key: int = Field(0, description="Edge index key for multigraphs")
    osmid: Any = Field(..., description="OSM way ID or list of IDs")
    name: Optional[str] = Field(None, description="Street name")
    length_meters: float = Field(..., description="Physical edge length in meters")
    bearing_degrees: float = Field(..., description="Initial bearing azimuth angle")
    geometry: GeoJSONGeometrySchema = Field(..., description="GeoJSON geometry of road segment")
    distance_meters: Optional[float] = Field(None, description="Distance from query point if applicable")
