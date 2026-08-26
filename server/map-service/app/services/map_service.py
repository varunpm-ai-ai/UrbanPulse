from typing import Dict, Any, List, Tuple, Optional
from shapely.geometry import Point, LineString, Polygon
from app.cache.memory import memory_graph_cache
from app.repositories.graph_repository import graph_repository
from app.validators.coordinates import validate_lat_lon, validate_bbox
from app.errors.exceptions import GraphNotLoadedError, ResourceNotFoundError
from app.models.graph import GraphNodeModel, GraphEdgeModel, GraphMetadataModel
from app.models.road import RoadAttributeModel
from app.utils.geo import haversine_distance, calculate_bearing, shapely_to_geojson_dict
from app.utils.logger import logger


class MapService:
    """
    Geographic Information System (GIS) Business Logic Service.
    Serves spatial road network attributes, nearest spatial feature lookups, bounding box queries,
    road classifications, and metadata. Strictly performs NO routing or pathfinding operations.
    """

    def get_version(self) -> Dict[str, Any]:
        """Retrieve active road graph version metadata."""
        meta = graph_repository.get_metadata()
        return {
            "version_id": meta.version_id,
            "region": meta.region,
            "loaded_at": meta.loaded_at,
            "node_count": meta.node_count,
            "edge_count": meta.edge_count,
            "crs": meta.crs
        }

    def get_statistics(self) -> Dict[str, Any]:
        """Retrieve graph statistical summary and road classification breakdown."""
        meta = graph_repository.get_metadata()
        breakdown = graph_repository.get_highway_breakdown()
        G = memory_graph_cache.get_graph()

        # Calculate total length in km
        total_length_meters = sum(data.get("length", 0.0) for _, _, data in G.edges(data=True))
        total_length_km = round(total_length_meters / 1000.0, 2)

        # Count multi-road intersections
        intersection_count = sum(1 for _, data in G.nodes(data=True) if data.get("street_count", 0) > 2)

        return {
            "region": meta.region,
            "version_id": meta.version_id,
            "total_nodes": meta.node_count,
            "total_edges": meta.edge_count,
            "total_road_length_km": total_length_km,
            "intersection_count": intersection_count,
            "bbox": {
                "min_lat": meta.min_lat,
                "min_lon": meta.min_lon,
                "max_lat": meta.max_lat,
                "max_lon": meta.max_lon
            },
            "highway_breakdown": breakdown
        }

    def find_nearest_node(self, latitude: float, longitude: float) -> Tuple[GraphNodeModel, float]:
        """
        Locate nearest road network node to a given coordinate.
        Returns (GraphNodeModel, distance_in_meters).
        """
        validate_lat_lon(latitude, longitude)
        indexer = memory_graph_cache.get_spatial_index()
        if not indexer:
            raise GraphNotLoadedError()

        node_id, n_lat, n_lon, dist = indexer.find_nearest_node(latitude, longitude)
        node_model = graph_repository.get_node_by_id(node_id)
        return node_model, dist

    def find_nearest_edge(self, latitude: float, longitude: float) -> Tuple[RoadAttributeModel, float]:
        """
        Locate nearest road segment edge to a given coordinate.
        Returns (RoadAttributeModel, distance_in_meters).
        """
        validate_lat_lon(latitude, longitude)
        indexer = memory_graph_cache.get_spatial_index()
        if not indexer:
            raise GraphNotLoadedError()

        u, v, key, geom, dist = indexer.find_nearest_edge(latitude, longitude)
        road_model = graph_repository.get_edge_metadata(u, v, key)
        return road_model, dist

    def get_road_details(self, u: int, v: int, key: int = 0) -> Dict[str, Any]:
        """Retrieve complete road metadata and full attribute details for an edge."""
        road_attr = graph_repository.get_edge_metadata(u, v, key)
        G = memory_graph_cache.get_graph()
        edge_data = G.edges[u, v, key]

        geom = edge_data.get("geometry")
        geojson_geom = shapely_to_geojson_dict(geom)

        return {
            "u": road_attr.u,
            "v": road_attr.v,
            "osmid": road_attr.osmid,
            "name": road_attr.name or "Unnamed Road",
            "road_type": road_attr.road_type,
            "lane_count": road_attr.lane_count,
            "road_width_meters": road_attr.road_width_meters,
            "surface_type": road_attr.surface_type,
            "speed_limit_kmh": road_attr.speed_limit_kmh,
            "is_one_way": road_attr.is_one_way,
            "is_roundabout": road_attr.is_roundabout,
            "is_bridge": road_attr.is_bridge,
            "is_tunnel": road_attr.is_tunnel,
            "has_bike_lane": road_attr.has_bike_lane,
            "length_meters": road_attr.length_meters,
            "bearing_degrees": road_attr.bearing_degrees,
            "geometry": geojson_geom
        }

    def get_nodes_in_bounding_box(
        self, min_lat: float, min_lon: float, max_lat: float, max_lon: float
    ) -> List[GraphNodeModel]:
        """Query all road network nodes located within bounding box."""
        validate_bbox(min_lat, min_lon, max_lat, max_lon)
        return graph_repository.get_nodes_in_bbox(min_lat, min_lon, max_lat, max_lon)

    def query_polygon(self, polygon_coordinates: List[Tuple[float, float]]) -> Dict[str, Any]:
        """
        Query road network features lying completely inside a custom polygon boundary.
        """
        if len(polygon_coordinates) < 3:
            raise ValueError("Polygon query requires at least 3 coordinate points")

        poly = Polygon([(lon, lat) for lat, lon in polygon_coordinates])
        G = memory_graph_cache.get_graph()

        matching_nodes = []
        for n, data in G.nodes(data=True):
            lat, lon = data.get("y", 0.0), data.get("x", 0.0)
            if poly.contains(Point(lon, lat)):
                matching_nodes.append(n)

        return {
            "matching_node_count": len(matching_nodes),
            "matching_node_ids": matching_nodes[:100]  # Return top 100
        }


map_service = MapService()
