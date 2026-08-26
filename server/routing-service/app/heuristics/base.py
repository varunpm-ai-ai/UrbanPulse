"""
Abstract Base Class for modular heuristics in Modified A*.
Allows interchangeable heuristic functions without modifying core search engine.
"""
from abc import ABC, abstractmethod
import networkx as nx


class BaseHeuristic(ABC):
    """Abstract heuristic interface."""

    @abstractmethod
    def calculate(self, u: str, target: str, graph: nx.DiGraph) -> float:
        """
        Calculates estimated cost h(u) from current node u to target node.
        
        Args:
            u: Current graph node ID
            target: Destination graph node ID
            graph: NetworkX DiGraph road network
            
        Returns:
            Admissible estimated lower bound cost to reach target
        """
        pass
