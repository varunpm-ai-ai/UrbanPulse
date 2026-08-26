import numpy as np
import networkx as nx
from typing import Tuple, List, Optional, Dict, Any
from shapely.geometry import Point, LineString
from shapely.ops import nearest_points
from rtree import index
from app.utils.geo import haversine_distance
from app.utils.logger import logger


class SpatialIndexer:
    """
    R-Tree spatial index for fast sub-millisecond nearest node and edge spatial lookups.
    """

    def __init__(self, graph: nx.MultiDiGraph):
        self.graph = graph
        self.node_rtree = index.Index()
        self.edge_rtree = index.Index()
        self._node_map: Dict[int, Tuple[int, float, float]] = {}
        self._edge_map: Dict[int, Tuple[int, int, int, LineString]] = {}
        self._build_index()

    def _build_index(self) -> None:
        logger.info("Building R-Tree spatial indices for nodes and edges...")

        # 1. Build Node Spatial Index
        for idx, (node_id, data) in enumerate(self.graph.nodes(data=True)):
            lat = data.get("y", 0.0)
            lon = data.get("x", 0.0)
            # RTree expects (minx, miny, maxx, maxy) -> (lon, lat, lon, lat)
            self.node_rtree.insert(idx, (lon, lat, lon, lat))
            self._node_map[idx] = (node_id, lat, lon)

        # 2. Build Edge Spatial Index
        edge_idx = 0
        for u, v, key, data in self.graph.edges(keys=True, data=True):
            geom: LineString = data.get("geometry")
            if geom:
                bounds = geom.bounds  # (minx, miny, maxx, maxy)
                self.edge_rtree.insert(edge_idx, bounds)
                self._edge_map[edge_idx] = (u, v, key, geom)
                edge_idx += 1

        logger.info(f"Spatial index built successfully: {len(self._node_map)} nodes, {len(self._edge_map)} edges indexed.")

    def find_nearest_node(self, lat: float, lon: float) -> Tuple[int, float, float, float]:
        """
        Find nearest graph node to given coordinate (lat, lon).
        Returns (node_id, node_lat, node_lon, distance_meters).
        """
        # Query nearest 5 candidate nodes from R-Tree
        nearest_ids = list(self.node_rtree.nearest((lon, lat, lon, lat), 5))
        if not nearest_ids:
            raise RuntimeError("Spatial index query returned no candidates")

        best_node_id = -1
        best_lat, best_lon = 0.0, 0.0
        min_dist = float("inf")

        for idx in nearest_ids:
            node_id, n_lat, n_lon = self._node_map[idx]
            dist = haversine_distance(lat, lon, n_lat, n_lon)
            if dist < min_dist:
                min_dist = dist
                best_node_id = node_id
                best_lat = n_lat
                best_lon = n_lon

        return best_node_id, best_lat, best_lon, round(min_dist, 2)

    def find_nearest_edge(self, lat: float, lon: float) -> Tuple[int, int, int, LineString, float]:
        """
        Find nearest road edge segment to given coordinate (lat, lon).
        Returns (u, v, key, LineString_geometry, distance_meters).
        """
        point = Point(lon, lat)
        nearest_ids = list(self.edge_rtree.nearest((lon, lat, lon, lat), 5))

        if not nearest_ids:
            raise RuntimeError("Edge spatial index query returned no candidates")

        best_edge = None
        min_dist_meters = float("inf")

        for idx in nearest_ids:
            u, v, key, geom = self._edge_map[idx]
            # Calculate distance using shapely nearest points
            p1, p2 = nearest_points(geom, point)
            dist_meters = haversine_distance(lat, lon, p1.y, p1.x)
            if dist_meters < min_dist_meters:
                min_dist_meters = dist_meters
                best_edge = (u, v, key, geom)

        if not best_edge:
            raise RuntimeError("No nearest edge found")

        u, v, key, geom = best_edge
        return u, v, key, geom, round(min_dist_meters, 2)
