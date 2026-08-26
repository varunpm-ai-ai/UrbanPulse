"""
Route Validator module.
Validates source/destination coordinates, graph availability, and network graph connectivity.
"""
import math
import networkx as nx
from app.schemas.routing import ValidationRequest, RouteValidationResponse
from app.clients.map_service_client import map_service_client


class RouteValidator:
    """Validates routing inputs and network path feasibility."""

    @classmethod
    def validate_request(cls, request: ValidationRequest) -> RouteValidationResponse:
        # 1. Validate coordinate ranges
        if not (-90.0 <= request.origin.lat <= 90.0 and -180.0 <= request.origin.lon <= 180.0):
            return RouteValidationResponse(
                is_valid=False, source_connected=False, destination_connected=False,
                estimated_straight_line_km=0.0, message="Origin coordinates out of range."
            )
        if not (-90.0 <= request.destination.lat <= 90.0 and -180.0 <= request.destination.lon <= 180.0):
            return RouteValidationResponse(
                is_valid=False, source_connected=False, destination_connected=False,
                estimated_straight_line_km=0.0, message="Destination coordinates out of range."
            )

        # 2. Check straight line distance
        dx = (request.destination.lon - request.origin.lon) * 111.0 * math.cos(math.radians((request.origin.lat + request.destination.lat) / 2.0))
        dy = (request.destination.lat - request.origin.lat) * 111.0
        straight_dist_km = round(math.hypot(dx, dy), 2)

        # 3. Retrieve road graph
        try:
            graph = map_service_client.get_graph(tenant_id=request.tenant_id or "default")
        except Exception as e:
            return RouteValidationResponse(
                is_valid=False, source_connected=False, destination_connected=False,
                estimated_straight_line_km=straight_dist_km, message=f"Graph unavailable: {str(e)}"
            )

        # 4. Resolve nearest nodes
        try:
            src_node = map_service_client.get_nearest_node(request.origin.lat, request.origin.lon, graph)
            source_ok = True
        except Exception:
            source_ok = False

        try:
            dst_node = map_service_client.get_nearest_node(request.destination.lat, request.destination.lon, graph)
            dest_ok = True
        except Exception:
            dest_ok = False

        if not source_ok or not dest_ok:
            return RouteValidationResponse(
                is_valid=False, source_connected=source_ok, destination_connected=dest_ok,
                estimated_straight_line_km=straight_dist_km, message="Nearest road node could not be resolved."
            )

        # 5. Check network reachability path
        has_route = nx.has_path(graph, src_node, dst_node)

        if not has_route:
            return RouteValidationResponse(
                is_valid=False, source_connected=True, destination_connected=True,
                estimated_straight_line_km=straight_dist_km, message="Graph network is disconnected between source and destination."
            )

        return RouteValidationResponse(
            is_valid=True, source_connected=True, destination_connected=True,
            estimated_straight_line_km=straight_dist_km, message="Route calculation is feasible and valid."
        )
