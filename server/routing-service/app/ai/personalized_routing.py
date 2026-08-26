"""
Prepared Interface for Future AI Personalized Routing Engine.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any


class IPersonalizedRoutingEngine(ABC):
    """Interface for rider profile personalization models (e.g. e-bike speed vs acoustic bike)."""

    @abstractmethod
    def get_user_preference_vector(self, user_id: str) -> Dict[str, float]:
        """Returns personalized weight multipliers tailored to a specific cyclist."""
        pass
