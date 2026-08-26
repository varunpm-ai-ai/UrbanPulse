"""
Prepared Interface for Future AI Route Recommendation Engine.
"""
from abc import ABC, abstractmethod


class IRouteRecommendationEngine(ABC):
    """Interface for generative AI route recommendations and contextual insights."""

    @abstractmethod
    def generate_recommendation_text(self, route_summary: dict, user_context: dict) -> str:
        """Generates natural language route recommendations."""
        pass
