"""
Modified A* Search Engine.
Modular, priority-queue-based graph routing algorithm supporting interchangeable heuristics,
dynamic edge costs, turn penalties, and algorithm execution profiling.
"""
import heapq
import time
import math
from typing import Dict, List, Optional, Tuple, Set
import networkx as nx

from app.heuristics.base import BaseHeuristic
from app.weights.weights_config import CostWeights
from app.cost_engine.cost_evaluator import DynamicCostEvaluator
from app.models.graph import EdgeData, PathResult
from app.errors.exceptions import NoRouteFoundException, NodeNotFoundException
from app.utils.logger import logger


class ModifiedAStar:
    """Production-grade Modular Modified A* Pathfinding Engine."""

    def __init__(self, heuristic: BaseHeuristic, weights: CostWeights, heuristic_weight: float = 1.0):
        self.heuristic = heuristic
        self.weights = weights
        self.heuristic_weight = heuristic_weight

    def search(
        self,
        graph: nx.DiGraph,
        source: str,
        target: str,
        max_search_nodes: int = 10000,
        forbidden_edges: Optional[Set[Tuple[str, str]]] = None
    ) -> PathResult:
        """
        Executes Modified A* search from source to target node on the road network graph.
        
        Args:
            graph: NetworkX DiGraph road network
            source: Source node ID
            target: Destination node ID
            max_search_nodes: Limit of node expansions to prevent infinite loops
            forbidden_edges: Optional set of (u, v) edge tuples to exclude (for alternative route generation)
            
        Returns:
            PathResult object containing sequence of nodes, edges, distance, time, and profiling metrics.
        """
        if source not in graph:
            raise NodeNotFoundException(f"Source node '{source}' not found in graph network.")
        if target not in graph:
            raise NodeNotFoundException(f"Target node '{target}' not found in graph network.")

        start_time = time.perf_counter()
        forbidden = forbidden_edges or set()

        # Priority queue storing tuples: (f_score, counter, current_node)
        # Counter breaks ties deterministically in Python priority queues
        open_set: List[Tuple[float, int, str]] = []
        counter = 0

        # Dynamic programming tracking tables
        g_score: Dict[str, float] = {source: 0.0}
        f_score: Dict[str, float] = {
            source: self.heuristic_weight * self.heuristic.calculate(source, target, graph)
        }
        came_from: Dict[str, str] = {}
        edge_used: Dict[str, Dict] = {}
        visited: Set[str] = set()

        heapq.heappush(open_set, (f_score[source], counter, source))
        nodes_expanded = 0

        while open_set:
            if nodes_expanded >= max_search_nodes:
                logger.warning(f"Modified A* search exceeded maximum allowed search limit ({max_search_nodes} nodes).")
                break

            current_f, _, current = heapq.heappop(open_set)

            if current == target:
                # Target reached! Reconstruct solution path
                exec_time_ms = (time.perf_counter() - start_time) * 1000.0
                return self._reconstruct_path(
                    graph, source, target, came_from, edge_used, g_score[target], nodes_expanded, exec_time_ms
                )

            if current in visited:
                continue
            visited.add(current)
            nodes_expanded += 1

            # Traverse outgoing edges (current -> neighbor)
            for neighbor in graph.successors(current):
                if (current, neighbor) in forbidden:
                    continue

                edge_dict = graph.get_edge_data(current, neighbor)
                if not edge_dict:
                    continue

                # Compute dynamic traversal cost for this edge
                step_cost = DynamicCostEvaluator.evaluate_edge_cost(edge_dict, self.weights)
                if math.isinf(step_cost):
                    continue  # Impassable or closed segment

                tentative_g = g_score[current] + step_cost

                if tentative_g < g_score.get(neighbor, math.inf):
                    # Found a strictly superior path to neighbor
                    came_from[neighbor] = current
                    edge_used[neighbor] = edge_dict
                    g_score[neighbor] = tentative_g
                    
                    h = self.heuristic.calculate(neighbor, target, graph)
                    f = tentative_g + (self.heuristic_weight * h)
                    f_score[neighbor] = f
                    
                    counter += 1
                    heapq.heappush(open_set, (f, counter, neighbor))

        # If loop exhausts without reaching target
        raise NoRouteFoundException(f"No valid routing path exists from '{source}' to '{target}'.")

    def _reconstruct_path(
        self,
        graph: nx.DiGraph,
        source: str,
        target: str,
        came_from: Dict[str, str],
        edge_used: Dict[str, Dict],
        total_cost: float,
        nodes_expanded: int,
        exec_time_ms: float
    ) -> PathResult:
        """Reconstructs ordered node list, edge list, and calculates distance/time metrics."""
        path_nodes: List[str] = [target]
        curr = target

        while curr != source:
            curr = came_from[curr]
            path_nodes.append(curr)
        path_nodes.reverse()

        path_edges: List[EdgeData] = []
        total_dist_meters = 0.0
        total_duration_sec = 0.0

        for i in range(len(path_nodes) - 1):
            u = path_nodes[i]
            v = path_nodes[i + 1]
            e_data = edge_used[v]
            edge_obj = EdgeData(**e_data) if isinstance(e_data, dict) else e_data
            path_edges.append(edge_obj)

            total_dist_meters += edge_obj.distance_meters
            
            # Calculate duration in seconds: (distance / speed_m_s)
            speed_ms = max(0.1, (edge_obj.current_speed_kmh * 1000.0) / 3600.0)
            total_duration_sec += (edge_obj.distance_meters / speed_ms)

        return PathResult(
            nodes=path_nodes,
            edges=path_edges,
            total_cost=total_cost,
            total_distance_meters=total_dist_meters,
            total_duration_seconds=total_duration_sec,
            nodes_expanded=nodes_expanded,
            execution_time_ms=exec_time_ms
        )
