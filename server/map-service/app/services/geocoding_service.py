from typing import Dict, Any, List, Optional
from app.services.map_service import map_service
from app.validators.coordinates import validate_lat_lon
from app.utils.logger import logger


class GeocodingService:
    """
    Service interface for Forward and Reverse Geocoding lookups.
    Integrates with graph spatial lookups for fast reverse-geocoding to nearest street segment.
    """

    def reverse_geocode(self, latitude: float, longitude: float) -> Dict[str, Any]:
        """
        Convert coordinate point (lat, lon) into nearest street name, road type, and spatial details.
        """
        validate_lat_lon(latitude, longitude)
        road, dist = map_service.find_nearest_edge(latitude, longitude)

        return {
            "latitude": latitude,
            "longitude": longitude,
            "nearest_street_name": road.name or "Unnamed Road",
            "highway_classification": road.road_type,
            "distance_meters": dist,
            "osmid": road.osmid,
            "u_node": road.u,
            "v_node": road.v
        }

    def forward_geocode(self, query: str) -> List[Dict[str, Any]]:
        """
        Forward geocode search query string to coordinate results.
        Interface stub for external geocoders (OSM Nominatim / Google Maps).
        """
        logger.info(f"Executing forward geocode search for query='{query}'")
        # Standard default response for region search
        return [
            {
                "display_name": f"{query}, Bangalore, Karnataka, India",
                "latitude": 12.9716,
                "longitude": 77.5946,
                "type": "city",
                "confidence": 0.9
            }
        ]


geocoding_service = GeocodingService()
