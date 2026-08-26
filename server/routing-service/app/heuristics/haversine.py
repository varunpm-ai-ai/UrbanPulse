"""
Haversine Heuristic module.
Computes great-circle geographical distance between coordinates.
"""
import math
import networkx as nx
from app.heuristics.base import BaseHeuristic


class HaversineHeuristic(BaseHeuristic):
    """Great-circle Haversine distance heuristic in meters."""

    EARTH_RADIUS_METERS = 6371000.0

    def calculate(self, u: str, target: str, graph: nx.DiGraph) -> float:
        node_u = graph.nodes[u]
        node_t = graph.nodes[target]

        lat1, lon1 = math.radians(node_u["lat"]), math.radians(node_u["lon"])
        lat2, lon2 = math.radians(node_t["lat"]), math.radians(node_t["lon"])

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = math.sin(dlat / 2.0) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2.0) ** 2
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

        return self.EARTH_RADIUS_METERS * c
