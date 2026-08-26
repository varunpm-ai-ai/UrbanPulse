"""
Traffic Evaluator module.
Computes real-time speed reduction and delay vectors.
"""
from typing import Dict, Any


class TrafficEvaluator:
    """Evaluates edge traffic state, congestion factor, and speed ratios."""

    @staticmethod
    def calculate_speed_factor(speed_limit_kmh: float, current_speed_kmh: float, congestion_factor: float) -> float:
        """
        Returns speed degradation multiplier (>= 1.0).
        High congestion or low current speed yields higher penalty.
        """
        if current_speed_kmh <= 1.0:
            return 10.0  # Near standstill
        ratio = speed_limit_kmh / max(1.0, current_speed_kmh)
        congestion_penalty = 1.0 + (congestion_factor * 2.0)
        return max(1.0, ratio * congestion_penalty)

    @staticmethod
    def calculate_traffic_delay_seconds(distance_meters: float, speed_limit_kmh: float, current_speed_kmh: float) -> float:
        """
        Computes estimated delay caused by traffic compared to free-flow speed.
        """
        if current_speed_kmh >= speed_limit_kmh:
            return 0.0
        
        free_flow_speed_ms = max(0.1, (speed_limit_kmh * 1000.0) / 3600.0)
        actual_speed_ms = max(0.1, (current_speed_kmh * 1000.0) / 3600.0)

        free_flow_time = distance_meters / free_flow_speed_ms
        actual_time = distance_meters / actual_speed_ms

        return max(0.0, actual_time - free_flow_time)
