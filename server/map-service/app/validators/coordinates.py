from typing import Tuple
from app.errors.exceptions import InvalidCoordinatesError

MIN_LATITUDE = -90.0
MAX_LATITUDE = 90.0
MIN_LONGITUDE = -180.0
MAX_LONGITUDE = 180.0


def validate_lat_lon(latitude: float, longitude: float) -> Tuple[float, float]:
    """
    Strictly validates latitude (-90 to 90) and longitude (-180 to 180).
    Returns (latitude, longitude) tuple if valid, else raises InvalidCoordinatesError.
    """
    if not (MIN_LATITUDE <= latitude <= MAX_LATITUDE):
        raise InvalidCoordinatesError(f"Latitude must be between {MIN_LATITUDE} and {MAX_LATITUDE}. Got: {latitude}")
    if not (MIN_LONGITUDE <= longitude <= MAX_LONGITUDE):
        raise InvalidCoordinatesError(f"Longitude must be between {MIN_LONGITUDE} and {MAX_LONGITUDE}. Got: {longitude}")
    return latitude, longitude


def validate_bbox(min_lat: float, min_lon: float, max_lat: float, max_lon: float) -> None:
    """
    Validates bounding box boundaries.
    """
    validate_lat_lon(min_lat, min_lon)
    validate_lat_lon(max_lat, max_lon)

    if min_lat > max_lat:
        raise InvalidCoordinatesError(f"min_lat ({min_lat}) cannot be greater than max_lat ({max_lat})")
    if min_lon > max_lon:
        raise InvalidCoordinatesError(f"min_lon ({min_lon}) cannot be greater than max_lon ({max_lon})")


from typing import Tuple
Tuple_Coordinates = Tuple[float, float]
