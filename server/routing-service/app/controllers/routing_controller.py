"""
Routing Controller module.
Handles request validation and delegates execution to domain services.
No business logic inside controllers.
"""
from typing import List
from app.schemas.routing import (
    RouteRequest,
    RouteResponse,
    AlternativeRouteRequest,
    AlternativeRouteResponse,
    ValidationRequest,
    RouteValidationResponse,
    ETARequest,
    ETABreakdown,
    AlgorithmMetadata,
    HeuristicType,
    PreferenceProfile
)
from app.services.route_generator import route_generator_service
from app.services.alternative_generator import alternative_route_generator_service
from app.validators.route_validator import RouteValidator
from app.eta.eta_calculator import ETACalculator
from app.clients.map_service_client import map_service_client
from app.algorithms.modified_astar import ModifiedAStar
from app.heuristics.factory import HeuristicFactory
from app.preferences.preference_manager import PreferenceProfileManager


class RoutingController:
    """HTTP Controller for Routing endpoints."""

    @staticmethod
    def compute_route(request: RouteRequest) -> RouteResponse:
        return route_generator_service.generate_route(request)

    @staticmethod
    def compute_alternative_routes(request: AlternativeRouteRequest) -> AlternativeRouteResponse:
        return alternative_route_generator_service.generate_alternatives(request)

    @staticmethod
    def validate_route(request: ValidationRequest) -> RouteValidationResponse:
        return RouteValidator.validate_request(request)

    @staticmethod
    def compute_eta(request: ETARequest) -> ETABreakdown:
        single_req = RouteRequest(
            origin=request.origin,
            destination=request.destination,
            profile=request.profile,
            tenant_id=request.tenant_id
        )
        route_res = route_generator_service.generate_route(single_req)
        return route_res.summary.eta

    @staticmethod
    def get_algorithm_metadata() -> List[AlgorithmMetadata]:
        return [
            AlgorithmMetadata(
                name="Modified A* Search Engine",
                description="Modular A* search engine supporting dynamic edge costs, turn penalties, multi-attribute weights, and pluggable heuristics.",
                heuristics_supported=[h.value for h in HeuristicType],
                profiles_supported=[p.value for p in PreferenceProfile],
                time_complexity="O(E + V log V)",
                space_complexity="O(V)"
            )
        ]

    @staticmethod
    def check_health() -> dict:
        return {
            "status": "HEALTHY",
            "service": "UrbanPulse Routing Service",
            "version": "1.0.0",
            "graph_status": "ONLINE"
        }


routing_controller = RoutingController()
