"""
Route Ranking Engine module.
Evaluates candidate routes, calculates confidence scores, and assigns numerical rankings.
"""
from typing import List
from app.schemas.routing import RouteResponse


class RouteRanker:
    """Ranks and scores alternative generated candidate routes."""

    @classmethod
    def rank_routes(cls, routes: List[RouteResponse]) -> List[RouteResponse]:
        if not routes:
            return []

        # Find min travel time for relative efficiency ratio calculation
        min_time = min(r.summary.eta.estimated_travel_time_minutes for r in routes)

        for route in routes:
            eta = route.summary.eta
            
            # Efficiency score: ratio of fastest route time to current route time
            efficiency_score = min(1.0, min_time / max(0.1, eta.estimated_travel_time_minutes))
            
            # Speed consistency score (penalize excessive traffic delays)
            delay_penalty = min(0.4, (eta.traffic_delay_minutes / max(1.0, eta.estimated_travel_time_minutes)))
            speed_score = max(0.0, 1.0 - delay_penalty)

            # Combined confidence score calculation
            confidence = (efficiency_score * 0.6) + (speed_score * 0.4)
            route.summary.confidence_score = round(max(0.1, min(1.0, confidence)), 2)

        # Sort candidate routes descending by confidence score
        routes.sort(key=lambda r: r.summary.confidence_score, reverse=True)

        # Assign ranks
        for idx, route in enumerate(routes, start=1):
            route.summary.rank = idx

        return routes
