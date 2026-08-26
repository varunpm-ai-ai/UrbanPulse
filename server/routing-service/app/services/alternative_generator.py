"""
Alternative Route Generator Service.
Generates distinct candidate routes across different profile objectives (Fastest, Balanced, Bike Friendly).
Ranks routes using RouteRanker.
"""
from typing import List
from app.services.route_generator import RouteGeneratorService
from app.ranking.route_ranker import RouteRanker
from app.schemas.routing import (
    AlternativeRouteRequest,
    AlternativeRouteResponse,
    RouteRequest,
    PreferenceProfile,
    HeuristicType,
    RouteResponse
)
from app.utils.logger import logger


class AlternativeRouteGeneratorService:
    """Generates and ranks multiple distinct candidate routes."""

    @classmethod
    def generate_alternatives(cls, request: AlternativeRouteRequest) -> AlternativeRouteResponse:
        candidates: List[RouteResponse] = []
        profiles_to_evaluate = [
            (PreferenceProfile.BIKE_FRIENDLY, HeuristicType.BIKE_AWARE),
            (PreferenceProfile.FASTEST, HeuristicType.TRAFFIC_AWARE),
            (PreferenceProfile.BALANCED, HeuristicType.HAVERSINE),
            (PreferenceProfile.SHORTEST, HeuristicType.EUCLIDEAN),
        ]

        # Limit to max_alternatives
        profiles_to_evaluate = profiles_to_evaluate[:request.max_alternatives]

        for profile, heuristic in profiles_to_evaluate:
            try:
                single_req = RouteRequest(
                    origin=request.origin,
                    destination=request.destination,
                    profile=profile,
                    heuristic=heuristic,
                    tenant_id=request.tenant_id
                )
                route_res = RouteGeneratorService.generate_route(single_req)
                
                # Check for geometric duplicates before adding
                is_duplicate = False
                for existing in candidates:
                    if existing.encoded_polyline == route_res.encoded_polyline:
                        is_duplicate = True
                        break
                if not is_duplicate:
                    candidates.append(route_res)
            except Exception as e:
                logger.warning(f"Failed to generate candidate route for profile '{profile.value}': {str(e)}")

        # Rank all distinct candidate routes using RouteRanker
        ranked_routes = RouteRanker.rank_routes(candidates)

        return AlternativeRouteResponse(routes=ranked_routes)


alternative_route_generator_service = AlternativeRouteGeneratorService()
