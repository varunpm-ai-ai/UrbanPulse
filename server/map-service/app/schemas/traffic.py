from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from app.schemas.spatial import CoordinateSchema, GeoJSONGeometrySchema


class TrafficFlowSchema(BaseModel):
    edge_u: int = Field(..., description="Road segment source node ID")
    edge_v: int = Field(..., description="Road segment target node ID")
    current_speed_kmh: float = Field(..., description="Observed real-time travel speed in km/h")
    free_flow_speed_kmh: float = Field(..., description="Uncongested free flow speed in km/h")
    current_travel_time_seconds: float = Field(..., description="Current travel duration for segment")
    free_flow_travel_time_seconds: float = Field(..., description="Ideal free flow travel duration")
    congestion_level: float = Field(..., description="Ratio 0.0 (free flow) to 1.0 (standstill)")
    confidence: float = Field(1.0, description="TomTom measurement confidence score (0.0 to 1.0)")
    updated_at: str = Field(..., description="Timestamp of traffic measurement update")


class TrafficIncidentSchema(BaseModel):
    incident_id: str = Field(..., description="Unique incident ID")
    incident_type: str = Field(..., description="JAM, ACCIDENT, ROAD_WORKS, CLOSURE, WEATHER")
    severity: int = Field(..., description="Severity level from 0 (minor) to 4 (critical)")
    description: str = Field(..., description="Human readable incident report")
    location: CoordinateSchema = Field(..., description="Point location of incident")
    is_road_closed: bool = Field(False, description="Flag indicating full road closure")
    delay_seconds: float = Field(0.0, description="Estimated delay caused by incident")
    affected_road_name: Optional[str] = Field(None, description="Name of affected street")
    geometry: Optional[GeoJSONGeometrySchema] = Field(None, description="Spatial line/area affected")
    start_time: Optional[str] = Field(None, description="Report start timestamp")
    end_time: Optional[str] = Field(None, description="Expected clear timestamp")
