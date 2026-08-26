from typing import Optional, List, Any
from pydantic import BaseModel, Field
from app.schemas.spatial import GeoJSONGeometrySchema


class TurnRestrictionSchema(BaseModel):
    from_edge: Any = Field(..., description="Origin edge OSM ID")
    via_node: int = Field(..., description="Junction node ID")
    to_edge: Any = Field(..., description="Restricted destination edge OSM ID")
    restriction_type: str = Field(..., description="e.g. no_left_turn, no_u_turn, only_straight")


class RoadMetadataSchema(BaseModel):
    u: int = Field(..., description="Source node ID")
    v: int = Field(..., description="Target node ID")
    osmid: Any = Field(..., description="OSM Way ID")
    name: Optional[str] = Field("Unnamed Road", description="Road name")
    road_type: str = Field(..., description="Road highway classification (e.g. primary, cycleway)")
    lane_count: int = Field(1, description="Number of lanes")
    road_width_meters: Optional[float] = Field(None, description="Estimated/recorded road width in meters")
    surface_type: str = Field("paved", description="Surface material (asphalt, paved, unpaved, gravel)")
    speed_limit_kmh: Optional[float] = Field(None, description="Legal max speed limit in km/h")
    is_one_way: bool = Field(False, description="One-way traffic indicator")
    is_roundabout: bool = Field(False, description="Roundabout junction indicator")
    is_bridge: bool = Field(False, description="Bridge structure indicator")
    is_tunnel: bool = Field(False, description="Tunnel structure indicator")
    has_bike_lane: bool = Field(False, description="Dedicated cycleway / bike lane presence")
    length_meters: float = Field(..., description="Road segment length in meters")
    bearing_degrees: float = Field(..., description="Compass orientation azimuth (0-360 deg)")
    geometry: GeoJSONGeometrySchema = Field(..., description="LineString geometry")


class RoadTypeSchema(BaseModel):
    road_type: str = Field(...)
    description: str = Field(...)
    is_suitable_for_bikes: bool = Field(...)
