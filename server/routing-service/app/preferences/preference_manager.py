"""
Preference Profile Engine.
Translates user choices (Fastest, Shortest, Bike Friendly, etc.) into exact CostWeights.
"""
from typing import Dict, Optional
from app.weights.weights_config import CostWeights
from app.schemas.routing import PreferenceProfile


class PreferenceProfileManager:
    """Manages profile configurations and dynamic custom weight overrides."""

    @classmethod
    def get_weights_for_profile(cls, profile: PreferenceProfile, custom_overrides: Optional[Dict[str, float]] = None) -> CostWeights:
        """
        Returns a tuned CostWeights instance for the specified profile,
        with optional user custom weight overrides merged in.
        """
        base_weights = CostWeights()

        if profile == PreferenceProfile.FASTEST:
            base_weights.distance_weight = 0.5
            base_weights.traffic_weight = 4.0
            base_weights.signal_delay_seconds = 20.0
            base_weights.highway_penalty = 1.0  # Allow fast roads

        elif profile == PreferenceProfile.SHORTEST:
            base_weights.distance_weight = 5.0
            base_weights.traffic_weight = 0.2
            base_weights.highway_penalty = 1.0

        elif profile == PreferenceProfile.BALANCED:
            base_weights.distance_weight = 1.0
            base_weights.traffic_weight = 1.5
            base_weights.bike_lane_separated_bonus = 0.5
            base_weights.residential_road_bonus = 0.85

        elif profile == PreferenceProfile.BIKE_FRIENDLY:
            base_weights.distance_weight = 1.0
            base_weights.traffic_weight = 3.0
            base_weights.bike_lane_separated_bonus = 0.2  # 80% cost reduction for dedicated cycleways
            base_weights.bike_lane_painted_bonus = 0.5
            base_weights.surface_cobblestone_penalty = 3.0
            base_weights.residential_road_bonus = 0.6
            base_weights.highway_penalty = 20.0  # Strongly penalize main highways

        elif profile == PreferenceProfile.SCENIC:
            base_weights.distance_weight = 0.8
            base_weights.residential_road_bonus = 0.4
            base_weights.bike_lane_separated_bonus = 0.3
            base_weights.highway_penalty = 30.0

        elif profile == PreferenceProfile.AVOID_HIGHWAYS:
            base_weights.highway_penalty = 1000.0

        elif profile == PreferenceProfile.AVOID_CONSTRUCTION:
            base_weights.construction_penalty = 1000.0
            base_weights.incident_penalty = 50.0

        elif profile == PreferenceProfile.PREFER_RESIDENTIAL:
            base_weights.residential_road_bonus = 0.3
            base_weights.highway_penalty = 10.0

        # Apply custom user overrides if provided
        if custom_overrides:
            current_dict = base_weights.model_dump()
            for key, val in custom_overrides.items():
                if key in current_dict:
                    current_dict[key] = val
            base_weights = CostWeights(**current_dict)

        return base_weights
