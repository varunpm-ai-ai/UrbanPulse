"""
Route Generator Service.
Orchestrates graph fetching, nearest node lookup, Modified A* search, ETA calculation,
navigation instruction generation, polyline encoding, and response formatting.
"""
import uuid
import time
from app.clients.map_service_client import map_service_client
from app.heuristics.factory import HeuristicFactory
from app.preferences.preference_manager import PreferenceProfileManager
from app.algorithms.modified_astar import ModifiedAStar
from app.eta.eta_calculator import ETACalculator
from app.instructions.navigation_generator import NavigationInstructionGenerator
from app.polyline.polyline_generator import PolylineGenerator
from app.services.route_optimizer import RouteOptimizer
from app.schemas.routing import RouteRequest, RouteResponse, RouteSummary
from app.utils.logger import logger


class RouteGeneratorService:
    """Core domain service for computing optimal routes."""

    @classmethod
    def generate_route(cls, request: RouteRequest) -> RouteResponse:
        start_time = time.perf_counter()
        tenant_id = request.tenant_id or "default"

        # 1. Fetch road graph from Map Service
        graph = map_service_client.get_graph(tenant_id=tenant_id)

        # 2. Resolve nearest graph nodes for origin & destination
        source_node = map_service_client.get_nearest_node(request.origin.lat, request.origin.lon, graph)
        target_node = map_service_client.get_nearest_node(request.destination.lat, request.destination.lon, graph)

        # 3. Instantiate configured Heuristic and Cost Weights
        heuristic_inst = HeuristicFactory.get(request.heuristic)
        cost_weights = PreferenceProfileManager.get_weights_for_profile(
            request.profile, request.custom_weights
        )

        # 4. Execute Modified A* algorithm
        engine = ModifiedAStar(heuristic=heuristic_inst, weights=cost_weights)
        raw_path_result = engine.search(graph, source_node, target_node)

        # 5. Optimize path
        path_result = RouteOptimizer.optimize_path(raw_path_result)

        # 6. Calculate ETA breakdown
        eta = ETACalculator.calculate_eta(path_result.edges)

        # 7. Generate Turn-by-Turn Navigation Instructions
        instructions = NavigationInstructionGenerator.generate_instructions(
            graph, path_result.nodes, path_result.edges
        )

        # 8. Format Polylines
        coordinates = PolylineGenerator.to_coordinate_list(graph, path_result.nodes)
        encoded_polyline = PolylineGenerator.encode_polyline(coordinates)

        total_exec_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

        summary = RouteSummary(
            route_id=f"route-{uuid.uuid4().hex[:8]}",
            profile=request.profile.value,
            confidence_score=0.95,
            rank=1,
            eta=eta,
            total_nodes_visited=path_result.nodes_expanded,
            execution_time_ms=total_exec_ms
        )

        logger.info(
            f"Generated route '{summary.route_id}' ({request.profile.value}) - "
            f"{eta.total_distance_km} km, {eta.estimated_travel_time_minutes} mins in {total_exec_ms} ms."
        )

        return RouteResponse(
            summary=summary,
            polyline=coordinates,
            encoded_polyline=encoded_polyline,
            instructions=instructions
        )


route_generator_service = RouteGeneratorService()
