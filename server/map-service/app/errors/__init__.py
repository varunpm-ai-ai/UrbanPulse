"""
Error handling and custom exception hierarchy.
"""
from app.errors.exceptions import (
    MapServiceException,
    InvalidCoordinatesError,
    GraphNotLoadedError,
    ResourceNotFoundError,
    TrafficAPIError,
    RateLimitExceededError
)

__all__ = [
    "MapServiceException",
    "InvalidCoordinatesError",
    "GraphNotLoadedError",
    "ResourceNotFoundError",
    "TrafficAPIError",
    "RateLimitExceededError"
]
