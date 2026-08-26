"""
Pydantic API Schemas package initialization.
"""
from app.schemas.common import ApiResponse, ErrorDetail
from app.schemas.spatial import CoordinateSchema, BoundingBoxSchema, GeoJSONGeometrySchema
from app.schemas.graph import GraphVersionSchema, GraphStatisticsSchema, NodeSchema, EdgeSchema
from app.schemas.road import RoadMetadataSchema, RoadTypeSchema, TurnRestrictionSchema
from app.schemas.traffic import TrafficFlowSchema, TrafficIncidentSchema

__all__ = [
    "ApiResponse",
    "ErrorDetail",
    "CoordinateSchema",
    "BoundingBoxSchema",
    "GeoJSONGeometrySchema",
    "GraphVersionSchema",
    "GraphStatisticsSchema",
    "NodeSchema",
    "EdgeSchema",
    "RoadMetadataSchema",
    "RoadTypeSchema",
    "TurnRestrictionSchema",
    "TrafficFlowSchema",
    "TrafficIncidentSchema",
]
