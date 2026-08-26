"""
ETA Engine.
Calculates total distance, travel time, average speed, and traffic delays.
"""
from typing import List
from app.models.graph import EdgeData
from app.schemas.routing import ETABreakdown
from app.traffic.traffic_evaluator import TrafficEvaluator


class ETACalculator:
    """Calculates comprehensive travel time and delay metrics."""

    @staticmethod
    def calculate_eta(path_edges: List[EdgeData]) -> ETABreakdown:
        total_distance_m = 0.0
        total_duration_sec = 0.0
        total_traffic_delay_sec = 0.0

        for edge in path_edges:
            total_distance_m += edge.distance_meters
            
            # Actual traversal duration
            actual_speed_ms = max(0.1, (edge.current_speed_kmh * 1000.0) / 3600.0)
            edge_duration = edge.distance_meters / actual_speed_ms
            
            # Add signal and roundabout delay penalties
            signal_delay = edge.traffic_signals_count * 15.0
            roundabout_delay = 5.0 if edge.is_roundabout else 0.0
            edge_duration += (signal_delay + roundabout_delay)

            total_duration_sec += edge_duration

            # Traffic delay calculation
            traffic_delay = TrafficEvaluator.calculate_traffic_delay_seconds(
                edge.distance_meters, edge.speed_limit_kmh, edge.current_speed_kmh
            )
            total_traffic_delay_sec += (traffic_delay + signal_delay)

        total_distance_km = total_distance_m / 1000.0
        total_duration_min = total_duration_sec / 60.0
        traffic_delay_min = total_traffic_delay_sec / 60.0

        travel_hours = max(0.001, total_duration_sec / 3600.0)
        avg_speed_kmh = total_distance_km / travel_hours

        return ETABreakdown(
            total_distance_km=round(total_distance_km, 2),
            estimated_travel_time_minutes=round(total_duration_min, 1),
            average_speed_kmh=round(avg_speed_kmh, 1),
            traffic_delay_minutes=round(traffic_delay_min, 1)
        )
