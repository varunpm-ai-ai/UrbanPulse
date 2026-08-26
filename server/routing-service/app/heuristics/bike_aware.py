"""
Bike-Aware Heuristic module.
Scales Haversine distance considering average cycling speed and elevation ascent penalty.
"""
import networkx as nx
from app.heuristics.haversine import HaversineHeuristic
from app.config.settings import settings


class BikeAwareHeuristic(HaversineHeuristic):
    """Bike-aware lower bound travel time and effort heuristic."""

    def __init__(self, avg_bike_speed_kmh: float = settings.DEFAULT_BIKE_AVERAGE_SPEED_KMH):
        super().__init__()
        self.bike_speed_ms = (avg_bike_speed_kmh * 1000.0) / 3600.0

    def calculate(self, u: str, target: str, graph: nx.DiGraph) -> float:
        distance = super().calculate(u, target, graph)
        
        # Consider elevation delta between current node and target
        node_u = graph.nodes[u]
        node_t = graph.nodes[target]
        elev_u = node_u.get("elevation_meters", 0.0)
        elev_t = node_t.get("elevation_meters", 0.0)
        ascent = max(0.0, elev_t - elev_u)

        # Baseline cycling travel time (seconds) + elevation energy penalty factor
        time_seconds = distance / self.bike_speed_ms
        elevation_penalty = ascent * 2.5

        return time_seconds + elevation_penalty
