"""
Navigation Instruction Generator module.
Analyzes path geometric vectors and road attributes to construct turn-by-turn instructions.
"""
import math
from typing import List
import networkx as nx
from app.models.graph import EdgeData
from app.schemas.common import Coordinate
from app.schemas.routing import NavigationInstruction


class NavigationInstructionGenerator:
    """Generates detailed turn-by-turn navigation instructions."""

    @staticmethod
    def _calculate_bearing(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculates compass bearing in degrees [0, 360) between two coordinates."""
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        delta_lambda = math.radians(lon2 - lon1)

        y = math.sin(delta_lambda) * math.cos(phi2)
        x = math.cos(phi1) * math.sin(phi2) - math.sin(phi1) * math.cos(phi2) * math.cos(delta_lambda)

        bearing = math.degrees(math.atan2(y, x))
        return (bearing + 360.0) % 360.0

    @classmethod
    def generate_instructions(cls, graph: nx.DiGraph, path_nodes: List[str], path_edges: List[EdgeData]) -> List[NavigationInstruction]:
        if not path_nodes or len(path_nodes) < 2:
            return []

        instructions: List[NavigationInstruction] = []
        step_number = 1

        # First step: Start journey
        n0 = graph.nodes[path_nodes[0]]
        e0 = path_edges[0]
        road_name_0 = e0.road_type.capitalize() + " Road"

        instructions.append(
            NavigationInstruction(
                step_number=step_number,
                instruction=f"Head {cls._bearing_to_cardinal(cls._calculate_bearing(n0['lat'], n0['lon'], graph.nodes[path_nodes[1]]['lat'], graph.nodes[path_nodes[1]]['lon']))} on {road_name_0}",
                action="Head",
                distance_meters=round(e0.distance_meters, 1),
                duration_seconds=round(e0.distance_meters / max(1.0, (e0.current_speed_kmh * 1000.0) / 3600.0), 1),
                road_name=road_name_0,
                location=Coordinate(lat=n0['lat'], lon=n0['lon'])
            )
        )

        for i in range(1, len(path_edges)):
            prev_node = graph.nodes[path_nodes[i - 1]]
            curr_node = graph.nodes[path_nodes[i]]
            next_node = graph.nodes[path_nodes[i + 1]]

            b1 = cls._calculate_bearing(prev_node['lat'], prev_node['lon'], curr_node['lat'], curr_node['lon'])
            b2 = cls._calculate_bearing(curr_node['lat'], curr_node['lon'], next_node['lat'], next_node['lon'])

            turn_angle = (b2 - b1 + 180.0) % 360.0 - 180.0

            curr_edge = path_edges[i]
            road_name = curr_edge.road_type.capitalize() + " Road"

            # Action determination
            if curr_edge.is_roundabout:
                action = "Roundabout"
                inst_text = f"Enter roundabout and take exit onto {road_name}"
            elif turn_angle > 45.0 and turn_angle <= 135.0:
                action = "Turn Right"
                inst_text = f"Turn Right onto {road_name}"
            elif turn_angle < -45.0 and turn_angle >= -135.0:
                action = "Turn Left"
                inst_text = f"Turn Left onto {road_name}"
            elif turn_angle > 135.0 or turn_angle < -135.0:
                action = "Make U-Turn"
                inst_text = f"Make U-Turn onto {road_name}"
            else:
                action = "Continue Straight"
                inst_text = f"Continue Straight on {road_name}"

            step_number += 1
            duration_sec = curr_edge.distance_meters / max(1.0, (curr_edge.current_speed_kmh * 1000.0) / 3600.0)

            instructions.append(
                NavigationInstruction(
                    step_number=step_number,
                    instruction=inst_text,
                    action=action,
                    distance_meters=round(curr_edge.distance_meters, 1),
                    duration_seconds=round(duration_sec, 1),
                    road_name=road_name,
                    location=Coordinate(lat=curr_node['lat'], lon=curr_node['lon'])
                )
            )

        # Destination Reached final instruction
        dest_node = graph.nodes[path_nodes[-1]]
        step_number += 1
        instructions.append(
            NavigationInstruction(
                step_number=step_number,
                instruction="You have arrived at your destination",
                action="Destination Reached",
                distance_meters=0.0,
                duration_seconds=0.0,
                road_name="Destination",
                location=Coordinate(lat=dest_node['lat'], lon=dest_node['lon'])
            )
        )

        return instructions

    @staticmethod
    def _bearing_to_cardinal(bearing: float) -> str:
        cardinals = ["North", "North-East", "East", "South-East", "South", "South-West", "West", "North-West"]
        idx = int((bearing + 22.5) / 45.0) % 8
        return cardinals[idx]
