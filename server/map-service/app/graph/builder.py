import networkx as nx
import osmnx as ox
from shapely.geometry import LineString, Point
from app.utils.geo import haversine_distance, calculate_bearing
from app.utils.logger import logger


class GraphBuilder:
    """
    Builds, processes, and enriches raw OpenStreetMap NetworkX graphs.
    Computes segment bearings, missing geometries, lane defaults, and bike friendliness metadata.
    """

    def process_and_enrich(self, raw_graph: nx.MultiDiGraph) -> nx.MultiDiGraph:
        """
        Enrich NetworkX graph with computed geospatial attributes.
        """
        logger.info(f"Processing and enriching graph with {raw_graph.number_of_nodes()} nodes...")
        G = raw_graph.copy()

        # 1. Enrich Nodes
        for node_id, data in G.nodes(data=True):
            street_count = data.get("street_count", G.degree(node_id))
            data["street_count"] = street_count
            data["is_intersection"] = street_count > 2

        # 2. Enrich Edges with length, bearing, and geometry
        for u, v, key, data in G.edges(keys=True, data=True):
            node_u = G.nodes[u]
            node_v = G.nodes[v]

            u_lat, u_lon = node_u.get("y", 0.0), node_u.get("x", 0.0)
            v_lat, v_lon = node_v.get("y", 0.0), node_v.get("x", 0.0)

            # Ensure edge geometry exists
            if "geometry" not in data or data["geometry"] is None:
                data["geometry"] = LineString([(u_lon, u_lat), (v_lon, v_lat)])

            # Ensure length is calculated
            if "length" not in data or data["length"] is None:
                data["length"] = haversine_distance(u_lat, u_lon, v_lat, v_lon)

            # Calculate bearing
            data["bearing"] = calculate_bearing(u_lat, u_lon, v_lat, v_lon)

            # Normalize highway classification
            highway = data.get("highway", "unclassified")
            if isinstance(highway, list):
                highway = highway[0]
            data["highway"] = str(highway)

            # Normalize surface classification
            surface = data.get("surface", "paved")
            if isinstance(surface, list):
                surface = surface[0]
            data["surface"] = str(surface)

        logger.info("Graph processing and enrichment completed successfully.")
        return G


graph_builder = GraphBuilder()
