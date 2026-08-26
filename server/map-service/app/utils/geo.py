import math
from typing import Tuple, List, Dict, Any
from shapely.geometry import LineString, Point, Polygon, mapping
import pyproj


# WGS84 Geodetic datum constant for accurate Earth radius calculation
EARTH_RADIUS_METERS = 6371008.8

# Geodetic projections transformer
wgs84_to_utm_transformer = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:3857", always_xy=True)


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance between two points on the Earth surface (in meters).
    Uses the Haversine formula.
    """
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return EARTH_RADIUS_METERS * c


def calculate_bearing(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate initial compass bearing (azimuth) between two coordinates in degrees (0..360).
    """
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    diff_lon_rad = math.radians(lon2 - lon1)

    x = math.sin(diff_lon_rad) * math.cos(lat2_rad)
    y = math.cos(lat1_rad) * math.sin(lat2_rad) - math.sin(lat1_rad) * math.cos(lat2_rad) * math.cos(diff_lon_rad)

    initial_bearing = math.atan2(x, y)
    initial_bearing = math.degrees(initial_bearing)
    compass_bearing = (initial_bearing + 360) % 360

    return round(compass_bearing, 2)


def is_within_bbox(lat: float, lon: float, min_lat: float, min_lon: float, max_lat: float, max_lon: float) -> bool:
    """Verify if a coordinate point falls inside a bounding box."""
    return min_lat <= lat <= max_lat and min_lon <= lon <= max_lon


def shapely_to_geojson_dict(geometry: Any) -> Dict[str, Any]:
    """Convert a Shapely geometry object (Point, LineString, Polygon) to a standard GeoJSON dict."""
    if geometry is None:
        return {}
    return mapping(geometry)
