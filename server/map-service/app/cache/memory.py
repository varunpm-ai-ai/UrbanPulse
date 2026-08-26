import threading
import time
import hashlib
from typing import Optional, Dict, Any, Tuple
import networkx as nx
from app.models.graph import GraphMetadataModel
from app.utils.logger import logger


class MemoryGraphCache:
    """
    Thread-safe in-memory cache for storing and hot-swapping NetworkX graph instances.
    Provides atomic read/write lock protection for graph operations.
    """

    def __init__(self):
        self._lock = threading.RLock()
        self._graph: Optional[nx.MultiDiGraph] = None
        self._metadata: Optional[GraphMetadataModel] = None
        self._version_id: Optional[str] = None
        self._spatial_index: Any = None

    def is_loaded(self) -> bool:
        """Check if graph is loaded and active."""
        with self._lock:
            return self._graph is not None

    def get_graph(self) -> nx.MultiDiGraph:
        """Retrieve active NetworkX graph reference."""
        with self._lock:
            if self._graph is None:
                raise RuntimeError("Graph is not loaded in memory")
            return self._graph

    def get_metadata(self) -> Optional[GraphMetadataModel]:
        """Retrieve active graph metadata."""
        with self._lock:
            return self._metadata

    def get_version(self) -> Optional[str]:
        """Retrieve current graph version ID."""
        with self._lock:
            return self._version_id

    def set_spatial_index(self, index_obj: Any) -> None:
        """Attach spatial R-tree / spatial index object to cache."""
        with self._lock:
            self._spatial_index = index_obj

    def get_spatial_index(self) -> Any:
        """Retrieve spatial index object."""
        with self._lock:
            return self._spatial_index

    def update_graph(self, graph: nx.MultiDiGraph, region: str) -> str:
        """
        Hot-swap graph in memory cleanly without service interruption.
        Generates a unique deterministic version hash based on graph structure and timestamp.
        """
        node_count = graph.number_of_nodes()
        edge_count = graph.number_of_edges()

        timestamp_str = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        raw_hash = f"{region}_{node_count}_{edge_count}_{timestamp_str}".encode("utf-8")
        version_id = f"v1_{hashlib.md5(raw_hash).hexdigest()[:12]}"

        # Calculate bounding box coordinates
        lats = [data["y"] for _, data in graph.nodes(data=True) if "y" in data]
        lons = [data["x"] for _, data in graph.nodes(data=True) if "x" in data]

        min_lat = min(lats) if lats else 0.0
        max_lat = max(lats) if lats else 0.0
        min_lon = min(lons) if lons else 0.0
        max_lon = max(lons) if lons else 0.0

        metadata = GraphMetadataModel(
            version_id=version_id,
            region=region,
            loaded_at=timestamp_str,
            node_count=node_count,
            edge_count=edge_count,
            min_lat=min_lat,
            min_lon=min_lon,
            max_lat=max_lat,
            max_lon=max_lon
        )

        with self._lock:
            self._graph = graph
            self._metadata = metadata
            self._version_id = version_id
            logger.info(
                f"Graph in-memory cache hot-swapped! version={version_id} "
                f"region='{region}' nodes={node_count} edges={edge_count}"
            )

        return version_id


memory_graph_cache = MemoryGraphCache()
