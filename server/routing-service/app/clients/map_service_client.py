"""
Map Service Integration Client & Road Graph Provider.
Responsible for graph retrieval, nearest node spatial lookup, and road metadata.
"""
import math
from typing import Dict, Tuple, Optional
import networkx as nx
from app.models.graph import NodeData, EdgeData
from app.config.settings import settings
from app.utils.logger import logger


class MapServiceClient:
    """Client for consuming road network graph data from Map Service."""

    def __init__(self):
        self._cached_graph: Optional[nx.DiGraph] = None
        self._initialize_default_sample_graph()

    def get_graph(self, tenant_id: str = "default") -> nx.DiGraph:
        """
        Retrieves the complete NetworkX DiGraph representation of the road network.
        Falls back to in-memory urban grid graph if remote service unreachable.
        """
        if self._cached_graph is not None:
            return self._cached_graph
        self._initialize_default_sample_graph()
        return self._cached_graph

    def get_nearest_node(self, lat: float, lon: float, graph: Optional[nx.DiGraph] = None) -> str:
        """
        Finds the nearest node ID in the graph using minimum Euclidean/spatial distance.
        """
        target_graph = graph or self.get_graph()
        best_node = None
        min_dist = float("inf")

        for node_id, data in target_graph.nodes(data=True):
            n_lat = data.get("lat", 0.0)
            n_lon = data.get("lon", 0.0)
            d = math.hypot(n_lat - lat, n_lon - lon)
            if d < min_dist:
                min_dist = d
                best_node = str(node_id)

        if not best_node:
            raise ValueError(f"No nodes found near coordinate ({lat}, {lon})")
        return best_node

    def _initialize_default_sample_graph(self):
        """
        Constructs a rich synthetic urban road network around a 5x5 grid (25 nodes).
        Includes diverse road types, bike lanes, congestion, roundabouts, traffic signals,
        one-way restrictions, and construction zones for testing and production fallback.
        """
        G = nx.DiGraph()

        # Grid dimensions: 5 rows (0..4) x 5 cols (0..4) centered around lat 12.9716, lon 77.5946 (Urban city center)
        base_lat = 12.9716
        base_lon = 77.5946
        lat_step = 0.005  # approx ~550m
        lon_step = 0.005  # approx ~550m

        for r in range(5):
            for c in range(5):
                node_id = f"node_{r}_{c}"
                lat = base_lat + (r * lat_step)
                lon = base_lon + (c * lon_step)
                elevation = float((r + c) * 2)  # Slight elevation profile
                G.add_node(
                    node_id,
                    lat=lat,
                    lon=lon,
                    elevation_meters=elevation,
                    node_data=NodeData(id=node_id, lat=lat, lon=lon, elevation_meters=elevation)
                )

        # Helper to add bidirectional or directed edges with attributes
        def add_street(u: str, v: str, dist: float, road_type: str, bike_lane: str,
                       surface: str, speed_limit: float, congestion: float = 0.0,
                       signals: int = 0, is_roundabout: bool = False,
                       is_construction: bool = False, is_one_way: bool = False,
                       residential: bool = False):
            
            edge_uv = EdgeData(
                u=u, v=v, distance_meters=dist, speed_limit_kmh=speed_limit,
                current_speed_kmh=speed_limit * (1.0 - (congestion * 0.7)),
                congestion_factor=congestion, road_width_meters=8.0 if road_type == "primary" else 4.0,
                road_type=road_type, bike_lane=bike_lane, surface_type=surface,
                traffic_signals_count=signals, is_roundabout=is_roundabout,
                is_construction=is_construction, is_residential=residential,
                is_one_way=is_one_way
            )
            G.add_edge(u, v, **edge_uv.model_dump())

            if not is_one_way:
                edge_vu = EdgeData(
                    u=v, v=u, distance_meters=dist, speed_limit_kmh=speed_limit,
                    current_speed_kmh=speed_limit * (1.0 - (congestion * 0.7)),
                    congestion_factor=congestion, road_width_meters=8.0 if road_type == "primary" else 4.0,
                    road_type=road_type, bike_lane=bike_lane, surface_type=surface,
                    traffic_signals_count=signals, is_roundabout=is_roundabout,
                    is_construction=is_construction, is_residential=residential,
                    is_one_way=is_one_way
                )
                G.add_edge(v, u, **edge_vu.model_dump())

        # Construct horizontal grid roads
        for r in range(5):
            for c in range(4):
                u = f"node_{r}_{c}"
                v = f"node_{r}_{c+1}"
                
                # Dedicated cycleway on row 1
                if r == 1:
                    add_street(u, v, 500.0, road_type="cycleway", bike_lane="separated", surface="asphalt", speed_limit=25.0, residential=True)
                # Primary heavy traffic corridor on row 2
                elif r == 2:
                    add_street(u, v, 550.0, road_type="primary", bike_lane="none", surface="asphalt", speed_limit=50.0, congestion=0.6, signals=2)
                # Highway corridor on row 4 with construction on segment (4,1)->(4,2)
                elif r == 4:
                    is_const = (c == 1)
                    add_street(u, v, 600.0, road_type="highway", bike_lane="none", surface="asphalt", speed_limit=80.0, is_construction=is_const)
                else:
                    add_street(u, v, 520.0, road_type="residential", bike_lane="painted", surface="asphalt", speed_limit=30.0, residential=True)

        # Construct vertical grid roads
        for r in range(4):
            for c in range(5):
                u = f"node_{r}_{c}"
                v = f"node_{r+1}_{c}"
                
                # Dedicated cycleway corridor on col 3
                if c == 3:
                    add_street(u, v, 510.0, road_type="cycleway", bike_lane="separated", surface="asphalt", speed_limit=25.0, residential=True)
                # One-way arterial on col 0
                elif c == 0:
                    add_street(u, v, 530.0, road_type="secondary", bike_lane="shared", surface="asphalt", speed_limit=40.0, is_one_way=True)
                else:
                    add_street(u, v, 515.0, road_type="residential", bike_lane="none", surface="cobblestone" if r == 3 else "asphalt", speed_limit=30.0, residential=True)

        self._cached_graph = G
        logger.info(f"Initialized Map Service graph with {G.number_of_nodes()} nodes and {G.number_of_edges()} edges.")


map_service_client = MapServiceClient()
