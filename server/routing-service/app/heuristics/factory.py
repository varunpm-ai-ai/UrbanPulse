"""
Heuristic Factory for instantiating and configuring dynamic heuristic strategies.
"""
from typing import Dict, Type
from app.heuristics.base import BaseHeuristic
from app.heuristics.euclidean import EuclideanHeuristic
from app.heuristics.haversine import HaversineHeuristic
from app.heuristics.traffic_aware import TrafficAwareHeuristic
from app.heuristics.bike_aware import BikeAwareHeuristic
from app.schemas.routing import HeuristicType


class HeuristicFactory:
    """Factory to retrieve heuristic implementations by enum type or custom name."""

    _registry: Dict[str, Type[BaseHeuristic]] = {
        HeuristicType.EUCLIDEAN: EuclideanHeuristic,
        HeuristicType.HAVERSINE: HaversineHeuristic,
        HeuristicType.TRAFFIC_AWARE: TrafficAwareHeuristic,
        HeuristicType.BIKE_AWARE: BikeAwareHeuristic,
    }

    @classmethod
    def register(cls, name: str, heuristic_cls: Type[BaseHeuristic]):
        """Allows runtime registration of custom user-defined heuristics."""
        cls._registry[name] = heuristic_cls

    @classmethod
    def get(cls, heuristic_type: str) -> BaseHeuristic:
        """Instantiates heuristic instance by key."""
        heuristic_cls = cls._registry.get(heuristic_type.lower())
        if not heuristic_cls:
            raise ValueError(f"Unknown heuristic type: {heuristic_type}. Available: {list(cls._registry.keys())}")
        return heuristic_cls()
