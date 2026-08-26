"""
Traffic-Aware Heuristic module.
Scales Haversine distance by estimated travel time based on network max free-flow speed.
"""
import networkx as nx
from app.heuristics.haversine import HaversineHeuristic
from app.config.settings import settings


class TrafficAwareHeuristic(HaversineHeuristic):
    """Traffic-aware lower bound travel time heuristic."""

    def __init__(self, max_free_flow_speed_kmh: float = 60.0):
        super().__init__()
        self.max_speed_ms = (max_free_flow_speed_kmh * 1000.0) / 3600.0

    def calculate(self, u: str, target: str, graph: nx.DiGraph) -> float:
        distance = super().calculate(u, target, graph)
        # Minimum time lower bound in seconds assuming max free flow speed
        estimated_seconds = distance / self.max_speed_ms
        return estimated_seconds
