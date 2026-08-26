from typing import Optional, List, Dict, Any, Tuple
import networkx as nx
from shapely.geometry import LineString, Point, Polygon
from app.cache.memory import memory_graph_cache
from app.errors.exceptions import GraphNotLoadedError, ResourceNotFoundError
from app.models.graph import GraphNodeModel, GraphEdgeModel, GraphMetadataModel
from app.models.road import RoadAttributeModel
from app.utils.geo import haversine_distance, calculate_bearing, shapely_to_geojson_dict, is_within_bbox
from app.utils.logger import logger


class GraphRepository:
    """
    Data Access Repository for querying nodes, edges, and spatial road attributes from active memory graph.
    """

    def _get_graph(self) -> nx.MultiDiGraph:
        if not memory_graph_cache.is_loaded():
            raise GraphNotLoadedError()
        return memory_graph_cache.get_graph()

    def get_metadata(self) -> GraphMetadataModel:
        meta = memory_graph_cache.get_metadata()
        if meta is None:
            raise GraphNotLoadedError()
        return meta

    def get_node_by_id(self, node_id: int) -> GraphNodeModel:
        G = self._get_graph()
        if node_id not in G.nodes:
            raise ResourceNotFoundError(f"Node ID {node_id} does not exist in graph")

        data = G.nodes[node_id]
        lat = data.get("y", 0.0)
        lon = data.get("x", 0.0)
        street_count = data.get("street_count", G.degree(node_id))
        is_intersection = street_count > 2

        return GraphNodeModel(
            node_id=node_id,
            latitude=lat,
            longitude=lon,
            is_intersection=is_intersection,
            street_count=street_count,
            elevation_meters=data.get("elevation"),
            tags=dict(data)
        )

    def get_edge_metadata(self, u: int, v: int, key: int = 0) -> RoadAttributeModel:
        G = self._get_graph()
        if not G.has_edge(u, v, key):
            raise ResourceNotFoundError(f"Edge ({u}, {v}, {key}) does not exist in graph")

        data = G.edges[u, v, key]
        node_u_data = G.nodes[u]
        node_v_data = G.nodes[v]

        u_lat, u_lon = node_u_data.get("y", 0.0), node_u_data.get("x", 0.0)
        v_lat, v_lon = node_v_data.get("y", 0.0), node_v_data.get("x", 0.0)

        # Calculate or extract length & bearing
        length = data.get("length")
        if length is None:
            length = haversine_distance(u_lat, u_lon, v_lat, v_lon)

        bearing = data.get("bearing")
        if bearing is None:
            bearing = calculate_bearing(u_lat, u_lon, v_lat, v_lon)

        # Extract attributes & highway classification
        highway = data.get("highway", "unclassified")
        if isinstance(highway, list):
            highway = highway[0]

        name = data.get("name")
        if isinstance(name, list):
            name = name[0]

        lanes_raw = data.get("lanes", "1")
        if isinstance(lanes_raw, list):
            lanes_raw = lanes_raw[0]
        try:
            lane_count = int(lanes_raw)
        except (ValueError, TypeError):
            lane_count = 1

        width_raw = data.get("width")
        if isinstance(width_raw, list):
            width_raw = width_raw[0]
        try:
            road_width = float(width_raw) if width_raw else None
        except (ValueError, TypeError):
            road_width = None

        maxspeed_raw = data.get("maxspeed")
        if isinstance(maxspeed_raw, list):
            maxspeed_raw = maxspeed_raw[0]
        try:
            speed_limit = float(str(maxspeed_raw).split()[0]) if maxspeed_raw else None
        except (ValueError, TypeError):
            speed_limit = None

        oneway = data.get("oneway", False)
        if isinstance(oneway, str):
            oneway = oneway.lower() in ["true", "1", "yes"]

        junction = data.get("junction")
        is_roundabout = junction == "roundabout"

        bridge = data.get("bridge")
        is_bridge = bridge is not None and bridge not in ["no", "false", "0"]

        tunnel = data.get("tunnel")
        is_tunnel = tunnel is not None and tunnel not in ["no", "false", "0"]

        cycleway = data.get("cycleway")
        has_bike_lane = (
            highway in ["cycleway", "path"] or
            cycleway is not None and cycleway not in ["no", "false"]
        )

        surface = data.get("surface", "paved")
        if isinstance(surface, list):
            surface = surface[0]

        return RoadAttributeModel(
            u=u,
            v=v,
            osmid=data.get("osmid", 0),
            name=name,
            road_type=str(highway),
            lane_count=lane_count,
            road_width_meters=road_width,
            surface_type=str(surface),
            speed_limit_kmh=speed_limit,
            is_one_way=bool(oneway),
            is_roundabout=bool(is_roundabout),
            is_bridge=bool(is_bridge),
            is_tunnel=bool(is_tunnel),
            has_bike_lane=bool(has_bike_lane),
            length_meters=round(float(length), 2),
            bearing_degrees=round(float(bearing), 2)
        )

    def get_nodes_in_bbox(self, min_lat: float, min_lon: float, max_lat: float, max_lon: float) -> List[GraphNodeModel]:
        G = self._get_graph()
        nodes = []
        for n, data in G.nodes(data=True):
            lat = data.get("y", 0.0)
            lon = data.get("x", 0.0)
            if is_within_bbox(lat, lon, min_lat, min_lon, max_lat, max_lon):
                street_count = data.get("street_count", G.degree(n))
                nodes.append(GraphNodeModel(
                    node_id=n,
                    latitude=lat,
                    longitude=lon,
                    is_intersection=street_count > 2,
                    street_count=street_count,
                    elevation_meters=data.get("elevation"),
                    tags=dict(data)
                ))
        return nodes

    def get_highway_breakdown(self) -> Dict[str, int]:
        G = self._get_graph()
        breakdown: Dict[str, int] = {}
        for _, _, data in G.edges(data=True):
            h = data.get("highway", "unclassified")
            if isinstance(h, list):
                h = h[0]
            h_str = str(h)
            breakdown[h_str] = breakdown.get(h_str, 0) + 1
        return breakdown


graph_repository = GraphRepository()
