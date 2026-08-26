"""
Pydantic schemas for routing requests, ETA requests, validation, and responses.
"""
from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.schemas.common import Coordinate


class PreferenceProfile(str, Enum):
    FASTEST = "fastest"
    SHORTEST = "shortest"
    BALANCED = "balanced"
    BIKE_FRIENDLY = "bike_friendly"
    SCENIC = "scenic"
    AVOID_HIGHWAYS = "avoid_highways"
    AVOID_CONSTRUCTION = "avoid_construction"
    PREFER_RESIDENTIAL = "prefer_residential"


class HeuristicType(str, Enum):
    EUCLIDEAN = "euclidean"
    HAVERSINE = "haversine"
    TRAFFIC_AWARE = "traffic_aware"
    BIKE_AWARE = "bike_aware"


class RouteRequest(BaseModel):
    """Single route calculation request."""
    origin: Coordinate
    destination: Coordinate
    profile: PreferenceProfile = PreferenceProfile.BALANCED
    heuristic: HeuristicType = HeuristicType.BIKE_AWARE
    tenant_id: Optional[str] = Field("default", description="Tenant ID for auditing and request tracing")
    custom_weights: Optional[Dict[str, float]] = Field(None, description="Optional overrides for cost engine weights")


class AlternativeRouteRequest(BaseModel):
    """Alternative routes calculation request."""
    origin: Coordinate
    destination: Coordinate
    tenant_id: Optional[str] = Field("default")
    max_alternatives: int = Field(3, ge=1, le=5)


class ValidationRequest(BaseModel):
    """Route validation request schema."""
    origin: Coordinate
    destination: Coordinate
    tenant_id: Optional[str] = Field("default")


class ETARequest(BaseModel):
    """ETA calculation request schema."""
    origin: Coordinate
    destination: Coordinate
    profile: PreferenceProfile = PreferenceProfile.FASTEST
    tenant_id: Optional[str] = Field("default")


class NavigationInstruction(BaseModel):
    """Turn-by-turn navigation step instruction."""
    step_number: int
    instruction: str
    action: str  # Turn Left, Turn Right, Continue Straight, Merge, Roundabout, Exit Roundabout, Destination Reached
    distance_meters: float
    duration_seconds: float
    road_name: str
    location: Coordinate


class ETABreakdown(BaseModel):
    """Comprehensive ETA calculation breakdown."""
    total_distance_km: float
    estimated_travel_time_minutes: float
    average_speed_kmh: float
    traffic_delay_minutes: float


class RouteSummary(BaseModel):
    """Computed route overview and metrics."""
    route_id: str
    profile: str
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    rank: int
    eta: ETABreakdown
    total_nodes_visited: int
    execution_time_ms: float


class RouteResponse(BaseModel):
    """Full single route response payload."""
    summary: RouteSummary
    polyline: List[Coordinate]
    encoded_polyline: str
    instructions: List[NavigationInstruction]


class AlternativeRouteResponse(BaseModel):
    """Alternative routes response payload."""
    routes: List[RouteResponse]


class RouteValidationResponse(BaseModel):
    """Validation result payload."""
    is_valid: bool
    source_connected: bool
    destination_connected: bool
    estimated_straight_line_km: float
    message: str


class AlgorithmMetadata(BaseModel):
    """Exposed search algorithm details."""
    name: str
    description: str
    heuristics_supported: List[str]
    profiles_supported: List[str]
    time_complexity: str
    space_complexity: str
