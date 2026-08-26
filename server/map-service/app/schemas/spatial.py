from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, field_validator


class CoordinateSchema(BaseModel):
    latitude: float = Field(..., description="Latitude coordinate (-90 to 90 degrees)")
    longitude: float = Field(..., description="Longitude coordinate (-180 to 180 degrees)")

    @field_validator("latitude")
    @classmethod
    def validate_lat(cls, v: float) -> float:
        if not (-90.0 <= v <= 90.0):
            raise ValueError(f"Latitude must be between -90 and 90 degrees. Got {v}")
        return v

    @field_validator("longitude")
    @classmethod
    def validate_lon(cls, v: float) -> float:
        if not (-180.0 <= v <= 180.0):
            raise ValueError(f"Longitude must be between -180 and 180 degrees. Got {v}")
        return v


class BoundingBoxSchema(BaseModel):
    min_latitude: float = Field(..., description="Minimum latitude (South)")
    min_longitude: float = Field(..., description="Minimum longitude (West)")
    max_latitude: float = Field(..., description="Maximum latitude (North)")
    max_longitude: float = Field(..., description="Maximum longitude (East)")


class GeoJSONGeometrySchema(BaseModel):
    type: str = Field(..., description="GeoJSON geometry type (Point, LineString, Polygon)")
    coordinates: Any = Field(..., description="Coordinates hierarchy according to GeoJSON specification")
