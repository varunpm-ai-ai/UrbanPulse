"""
Common shared schemas for coordinates, bounding boxes, and API metadata.
"""
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class Coordinate(BaseModel):
    """Geographic point representation (Latitude, Longitude)."""
    lat: float = Field(..., description="Latitude in decimal degrees [-90 to 90]")
    lon: float = Field(..., description="Longitude in decimal degrees [-180 to 180]")

    @field_validator("lat")
    @classmethod
    def validate_latitude(cls, v: float) -> float:
        if not (-90.0 <= v <= 90.0):
            raise ValueError("Latitude must be between -90.0 and 90.0")
        return v

    @field_validator("lon")
    @classmethod
    def validate_longitude(cls, v: float) -> float:
        if not (-180.0 <= v <= 180.0):
            raise ValueError("Longitude must be between -180.0 and 180.0")
        return v


class BoundingBox(BaseModel):
    """Bounding box for spatial network queries."""
    min_lat: float
    min_lon: float
    max_lat: float
    max_lon: float


class ErrorResponse(BaseModel):
    """Standardized API Error Response."""
    code: str
    message: str
    request_id: Optional[str] = None
    details: Optional[dict] = None
