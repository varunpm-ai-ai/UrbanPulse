"""
Domain exceptions and custom HTTP error handlers.
"""
from app.errors.exceptions import (
    RoutingException,
    InvalidCoordinatesException,
    GraphUnavailableException,
    NodeNotFoundException,
    NoRouteFoundException,
    InvalidPreferenceException,
    RateLimitExceededException,
)

__all__ = [
    "RoutingException",
    "InvalidCoordinatesException",
    "GraphUnavailableException",
    "NodeNotFoundException",
    "NoRouteFoundException",
    "InvalidPreferenceException",
    "RateLimitExceededException",
]
