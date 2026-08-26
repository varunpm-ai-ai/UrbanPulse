"""
Dynamic Cost Evaluator module.
Evaluates multi-attribute dynamic cost functions for graph edges.
"""
import math
from typing import Dict, Any
from app.models.graph import EdgeData
from app.weights.weights_config import CostWeights
from app.traffic.traffic_evaluator import TrafficEvaluator


class DynamicCostEvaluator:
    """Computes exact traversal cost for a network edge given dynamic context."""

    @staticmethod
    def evaluate_edge_cost(edge_dict: Dict[str, Any], weights: CostWeights) -> float:
        """
        Calculates dynamic cost for edge given attributes and active weights profile.
        
        Returns:
            float: Evaluated numerical cost (math.inf if impassable/closed/illegal).
        """
        # Parse edge data
        edge = EdgeData(**edge_dict) if isinstance(edge_dict, dict) else edge_dict

        # Prohibitive checks (Closed road, turn restriction violation)
        if edge.is_closed:
            return math.inf
        if edge.turn_restriction:
            return math.inf

        # 1. Base Distance Cost
        base_cost = edge.distance_meters * weights.distance_weight

        # 2. Traffic Congestion & Speed Degradation
        speed_factor = TrafficEvaluator.calculate_speed_factor(
            edge.speed_limit_kmh, edge.current_speed_kmh, edge.congestion_factor
        )
        traffic_cost = base_cost * (speed_factor - 1.0) * weights.traffic_weight

        # 3. Bike Lane Bonus Multiplier
        lane_modifier = 1.0
        if edge.bike_lane == "separated":
            lane_modifier = weights.bike_lane_separated_bonus
        elif edge.bike_lane == "painted":
            lane_modifier = weights.bike_lane_painted_bonus
        elif edge.bike_lane == "shared":
            lane_modifier = weights.bike_lane_shared_bonus

        # 4. Surface Type Modifier
        surface_modifier = 1.0
        if edge.surface_type == "cobblestone":
            surface_modifier = weights.surface_cobblestone_penalty
        elif edge.surface_type == "unpaved" or edge.surface_type == "gravel":
            surface_modifier = weights.surface_unpaved_penalty

        # 5. Road Hierarchy / Class Modifier
        road_type_modifier = 1.0
        if edge.road_type == "highway":
            road_type_modifier = weights.highway_penalty
        elif edge.is_residential:
            road_type_modifier = weights.residential_road_bonus
        elif edge.road_type == "cycleway":
            road_type_modifier = weights.bike_lane_separated_bonus

        # 6. Fixed Delays (Signals & Roundabouts converted to equivalent cost)
        signal_cost = edge.traffic_signals_count * weights.signal_delay_seconds * 2.0
        roundabout_cost = (weights.roundabout_delay_seconds * 2.0) if edge.is_roundabout else 0.0

        # 7. Hazards & Construction
        construction_cost = (base_cost * (weights.construction_penalty - 1.0)) if edge.is_construction else 0.0
        incident_cost = edge.incident_count * weights.incident_penalty * 10.0

        # 8. Structural Penalties (Bridges / Tunnels)
        bridge_cost = (base_cost * (weights.bridge_penalty - 1.0)) if edge.is_bridge else 0.0
        tunnel_cost = (base_cost * (weights.tunnel_penalty - 1.0)) if edge.is_tunnel else 0.0

        # Combine multiplicative and additive components
        modified_distance_cost = base_cost * lane_modifier * surface_modifier * road_type_modifier

        total_cost = (
            modified_distance_cost +
            traffic_cost +
            signal_cost +
            roundabout_cost +
            construction_cost +
            incident_cost +
            bridge_cost +
            tunnel_cost
        )

        return max(0.0, total_cost)
