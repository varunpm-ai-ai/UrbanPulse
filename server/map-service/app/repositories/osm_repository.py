import os
from pathlib import Path
from typing import Optional
import osmnx as ox
import networkx as nx
from app.config.settings import settings
from app.utils.logger import logger


class OSMRepository:
    """
    Repository responsible for fetching, downloading, and persisting OpenStreetMap data via OSMnx.
    Configures OSMnx settings, handles disk cache storage, and converts raw OSM data to NetworkX graphs.
    """

    def __init__(self):
        # Configure OSMnx global parameters
        ox.settings.use_cache = True
        ox.settings.log_console = False

    def get_cache_file_path(self, region: str, network_type: str) -> Path:
        """Derive cached GraphML file path for region and network type."""
        safe_region = region.lower().replace(",", "").replace(" ", "_")
        file_name = f"osm_{safe_region}_{network_type}.graphml"
        return settings.OSM_DATA_PATH / file_name

    def load_from_disk_cache(self, region: str, network_type: str) -> Optional[nx.MultiDiGraph]:
        """Try loading graph from local GraphML file cache."""
        cache_file = self.get_cache_file_path(region, network_type)
        if cache_file.exists():
            try:
                logger.info(f"Loading OSM graph from disk cache: {cache_file}")
                graph = ox.load_graphml(cache_file)
                logger.info(f"Successfully loaded graph from disk ({graph.number_of_nodes()} nodes)")
                return graph
            except Exception as e:
                logger.error(f"Failed to load cached graphml file ({str(e)}). Will re-fetch from Overpass API.")
        return None

    def save_to_disk_cache(self, graph: nx.MultiDiGraph, region: str, network_type: str) -> Path:
        """Save graph to local GraphML file cache."""
        cache_file = self.get_cache_file_path(region, network_type)
        cache_file.parent.mkdir(parents=True, exist_ok=True)
        try:
            logger.info(f"Saving graph to disk cache: {cache_file}")
            ox.save_graphml(graph, filepath=cache_file)
            logger.info("Successfully persisted graph to disk cache.")
        except Exception as e:
            logger.error(f"Error persisting GraphML cache file: {str(e)}")
        return cache_file

    def download_osm_graph(self, region: str, network_type: str = "bike") -> nx.MultiDiGraph:
        """
        Download road network graph from OpenStreetMap via Overpass API for a region/place name.
        `network_type` defaults to 'bike' (or 'drive', 'walk', 'all').
        """
        logger.info(f"Downloading OpenStreetMap network data for place='{region}' network_type='{network_type}'...")
        try:
            # Download graph from place name
            graph = ox.graph_from_place(region, network_type=network_type, simplify=True)
            logger.info(f"Successfully downloaded OSM graph for '{region}' ({graph.number_of_nodes()} nodes).")
            # Persist to disk cache
            self.save_to_disk_cache(graph, region, network_type)
            return graph
        except Exception as e:
            logger.error(f"Failed to download graph from OSM for '{region}': {str(e)}")
            raise e


osm_repository = OSMRepository()
