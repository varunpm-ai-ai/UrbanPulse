"""
Euclidean Heuristic module.
Computes standard planar spatial distance in projected coordinate space.
"""
import math
import networkx as nx
from app.heuristics.base import BaseHeuristic


class EuclideanHeuristic(BaseHeuristic):
    """Euclidean distance in spatial metric units."""

    def calculate(self, u: str, target: str, graph: nx.DiGraph) -> float:
        node_u = graph.nodes[u]
        node_t = graph.nodes[target]

        lat_u, lon_u = node_u["lat"], node_u["lon"]
        lat_t, lon_t = node_t["lat"], node_t["lon"]

        # Approximate metric conversion (~111,000 meters per degree lat/lon)
        dx = (lon_t - lon_u) * 111000.0 * math.cos(math.radians((lat_u + lat_t) / 2.0))
        dy = (lat_t - lat_u) * 111000.0

        return math.hypot(dx, dy)
