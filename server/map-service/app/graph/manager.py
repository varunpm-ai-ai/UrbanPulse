import threading
from typing import Optional
from app.config.settings import settings
from app.repositories.osm_repository import osm_repository
from app.graph.builder import graph_builder
from app.graph.indexer import SpatialIndexer
from app.cache.memory import memory_graph_cache
from app.utils.logger import logger


class GraphManager:
    """
    Manages the lifecycle of road network graphs.
    Handles startup loading, background reloads, hot-swapping memory cache, and spatial index updates.
    """

    def __init__(self):
        self._reload_lock = threading.Lock()

    def initialize(self, region: str = settings.MAP_REGION, network_type: str = settings.NETWORK_TYPE) -> str:
        """
        Initializes graph on application startup.
        Loads from disk cache if present, otherwise downloads from OpenStreetMap.
        """
        logger.info(f"Initializing GraphManager for region='{region}', network_type='{network_type}'...")

        # 1. Check disk cache first
        graph = osm_repository.load_from_disk_cache(region, network_type)

        # 2. Download from OSM if missing
        if graph is None:
            logger.info("Graph not found in local disk cache. Downloading from OpenStreetMap...")
            graph = osm_repository.download_osm_graph(region, network_type)

        # 3. Enrich graph with metadata & attributes
        enriched_graph = graph_builder.process_and_enrich(graph)

        # 4. Build Spatial Indexer
        spatial_index = SpatialIndexer(enriched_graph)

        # 5. Hot-swap memory cache
        version_id = memory_graph_cache.update_graph(enriched_graph, region)
        memory_graph_cache.set_spatial_index(spatial_index)

        logger.info(f"GraphManager successfully initialized! Version ID: {version_id}")
        return version_id

    def reload_graph(self, region: str = settings.MAP_REGION, force_redownload: bool = False) -> str:
        """
        Supports zero-downtime hot-reloading of the road graph without restarting the service.
        """
        with self._reload_lock:
            logger.info(f"Starting hot-reload of graph for region='{region}' (force_redownload={force_redownload})...")

            if force_redownload:
                graph = osm_repository.download_osm_graph(region, settings.NETWORK_TYPE)
            else:
                graph = osm_repository.load_from_disk_cache(region, settings.NETWORK_TYPE)
                if graph is None:
                    graph = osm_repository.download_osm_graph(region, settings.NETWORK_TYPE)

            enriched_graph = graph_builder.process_and_enrich(graph)
            spatial_index = SpatialIndexer(enriched_graph)

            version_id = memory_graph_cache.update_graph(enriched_graph, region)
            memory_graph_cache.set_spatial_index(spatial_index)

            logger.info(f"Graph hot-reload completed successfully. Active version: {version_id}")
            return version_id


graph_manager = GraphManager()
