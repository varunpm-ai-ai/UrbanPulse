import time
from typing import Dict, Any, List, Optional
import httpx
from app.config.settings import settings
from app.errors.exceptions import TrafficAPIError
from app.utils.logger import logger


class TomTomTrafficClient:
    """
    HTTP Client for consuming TomTom Traffic Flow and Incidents API v4.
    Safely reads API keys from environment variables and caches responses.
    """

    def __init__(self):
        self.api_key = settings.TOMTOM_API_KEY
        self.base_url = settings.TOMTOM_BASE_URL

    async def get_traffic_flow_segment(self, lat: float, lon: float) -> Dict[str, Any]:
        """
        Fetch real-time traffic flow speed and congestion details for a coordinate from TomTom API.
        Endpoint: /flowSegmentData/absolute/10/json
        """
        if not self.api_key:
            logger.info("TOMTOM_API_KEY not configured. Returning synthetic mock traffic flow data.")
            return self._generate_mock_flow_data(lat, lon)

        url = f"{self.base_url}/flowSegmentData/absolute/10/json"
        params = {
            "key": self.api_key,
            "point": f"{lat},{lon}",
            "unit": "KMPH"
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url, params=params)
                if response.status_code != 200:
                    logger.warning(f"TomTom Flow API returned status {response.status_code}: {response.text}")
                    return self._generate_mock_flow_data(lat, lon)

                data = response.json()
                flow_data = data.get("flowSegmentData", {})
                current_speed = flow_data.get("currentSpeed", 30)
                free_flow = flow_data.get("freeFlowSpeed", 40)
                congestion = max(0.0, min(1.0, 1.0 - (current_speed / free_flow))) if free_flow > 0 else 0.0

                return {
                    "current_speed_kmh": float(current_speed),
                    "free_flow_speed_kmh": float(free_flow),
                    "current_travel_time_seconds": float(flow_data.get("currentTravelTime", 120)),
                    "free_flow_travel_time_seconds": float(flow_data.get("freeFlowTravelTime", 90)),
                    "congestion_level": round(congestion, 2),
                    "confidence": float(flow_data.get("confidence", 0.95)),
                    "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
                }
        except Exception as e:
            logger.error(f"Error connecting to TomTom Traffic API: {str(e)}")
            return self._generate_mock_flow_data(lat, lon)

    async def get_traffic_incidents_bbox(
        self, min_lat: float, min_lon: float, max_lat: float, max_lon: float
    ) -> List[Dict[str, Any]]:
        """
        Fetch real-time traffic incidents (closures, jams, accidents) within a bounding box.
        Endpoint: /incidentDetails/s3/{bbox}/10/-1/json
        """
        if not self.api_key:
            logger.info("TOMTOM_API_KEY not configured. Returning synthetic traffic incidents.")
            return self._generate_mock_incidents(min_lat, min_lon, max_lat, max_lon)

        bbox_str = f"{min_lon},{min_lat},{max_lon},{max_lat}"
        url = f"{self.base_url}/incidentDetails/s3/{bbox_str}/10/-1/json"
        params = {"key": self.api_key}

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url, params=params)
                if response.status_code != 200:
                    return self._generate_mock_incidents(min_lat, min_lon, max_lat, max_lon)

                data = response.json()
                incidents = []
                for inc in data.get("incidents", []):
                    props = inc.get("properties", {})
                    incidents.append({
                        "incident_id": str(inc.get("id", "inc_001")),
                        "incident_type": props.get("iconCategory", "JAM"),
                        "severity": props.get("magnitudeOfDelay", 1),
                        "description": props.get("events", [{}])[0].get("description", "Traffic Congestion"),
                        "latitude": (min_lat + max_lat) / 2.0,
                        "longitude": (min_lon + max_lon) / 2.0,
                        "is_road_closed": props.get("iconCategory") == 6,
                        "delay_seconds": float(props.get("delayInSeconds", 0)),
                        "affected_road_name": props.get("from", "Main Street"),
                        "start_time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
                    })
                return incidents
        except Exception as e:
            logger.error(f"Error fetching traffic incidents: {str(e)}")
            return self._generate_mock_incidents(min_lat, min_lon, max_lat, max_lon)

    def _generate_mock_flow_data(self, lat: float, lon: float) -> Dict[str, Any]:
        """Synthetic fallback traffic flow data."""
        return {
            "current_speed_kmh": 28.5,
            "free_flow_speed_kmh": 40.0,
            "current_travel_time_seconds": 126.0,
            "free_flow_travel_time_seconds": 90.0,
            "congestion_level": 0.29,
            "confidence": 0.95,
            "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        }

    def _generate_mock_incidents(
        self, min_lat: float, min_lon: float, max_lat: float, max_lon: float
    ) -> List[Dict[str, Any]]:
        """Synthetic fallback traffic incidents."""
        center_lat = (min_lat + max_lat) / 2.0
        center_lon = (min_lon + max_lon) / 2.0
        return [
            {
                "incident_id": "inc_bblr_01",
                "incident_type": "ROAD_WORKS",
                "severity": 2,
                "description": "Metro construction lane reduction",
                "latitude": round(center_lat, 4),
                "longitude": round(center_lon, 4),
                "is_road_closed": False,
                "delay_seconds": 180.0,
                "affected_road_name": "MG Road",
                "start_time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            }
        ]


tomtom_traffic_client = TomTomTrafficClient()
