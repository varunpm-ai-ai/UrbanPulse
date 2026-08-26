"""
Polyline Generator module.
Converts node sequences to coordinate arrays and Google Encoded Polyline format.
"""
from typing import List
import networkx as nx
from app.schemas.common import Coordinate


class PolylineGenerator:
    """Generates coordinate arrays and Google polyline algorithm strings."""

    @staticmethod
    def to_coordinate_list(graph: nx.DiGraph, path_nodes: List[str]) -> List[Coordinate]:
        coords: List[Coordinate] = []
        for node_id in path_nodes:
            n_data = graph.nodes[node_id]
            coords.append(Coordinate(lat=n_data["lat"], lon=n_data["lon"]))
        return coords

    @classmethod
    def encode_polyline(cls, coordinates: List[Coordinate]) -> str:
        """
        Encodes a sequence of Coordinate objects into a Google Polyline format string.
        Precision: 1e5 (5 decimal places).
        """
        if not coordinates:
            return ""

        output = []
        prev_lat = 0
        prev_lon = 0

        for coord in coordinates:
            lat = int(round(coord.lat * 1e5))
            lon = int(round(coord.lon * 1e5))

            d_lat = lat - prev_lat
            d_lon = lon - prev_lon

            prev_lat = lat
            prev_lon = lon

            output.append(cls._encode_signed_number(d_lat))
            output.append(cls._encode_signed_number(d_lon))

        return "".join(output)

    @staticmethod
    def _encode_signed_number(num: int) -> str:
        sgn_num = num << 1
        if num < 0:
            sgn_num = ~sgn_num

        result = []
        while sgn_num >= 0x20:
            result.append(chr((0x20 | (sgn_num & 0x1F)) + 63))
            sgn_num >>= 5
        result.append(chr(sgn_num + 63))

        return "".join(result)
