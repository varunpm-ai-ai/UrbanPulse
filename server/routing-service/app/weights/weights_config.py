"""
Dynamic Cost Weights configuration model.
All edge cost parameters are configurable and non-hardcoded.
"""
from pydantic import BaseModel, Field


class CostWeights(BaseModel):
    """Configurable weight factors for edge cost evaluation."""
    distance_weight: float = Field(1.0, description="Base physical distance weight multiplier")
    traffic_weight: float = Field(2.0, description="Traffic congestion & speed penalty weight")
    road_width_weight: float = Field(0.5, description="Road width bonus weight (wider = preferred)")
    bike_lane_separated_bonus: float = Field(0.4, description="Multiplier bonus for dedicated separated bike lanes")
    bike_lane_painted_bonus: float = Field(0.7, description="Multiplier bonus for painted bike lanes")
    bike_lane_shared_bonus: float = Field(0.9, description="Multiplier bonus for shared bike lanes")
    surface_cobblestone_penalty: float = Field(1.8, description="Multiplier penalty for cobblestone surface")
    surface_unpaved_penalty: float = Field(2.0, description="Multiplier penalty for unpaved surface")
    signal_delay_seconds: float = Field(15.0, description="Estimated delay per traffic signal")
    roundabout_delay_seconds: float = Field(5.0, description="Estimated delay per roundabout")
    construction_penalty: float = Field(10.0, description="Heavy cost multiplier for construction zones")
    incident_penalty: float = Field(5.0, description="Cost penalty per reported active incident")
    closure_penalty: float = Field(1e9, description="Prohibitive cost multiplier for closed roads")
    residential_road_bonus: float = Field(0.8, description="Cost multiplier for peaceful residential streets")
    turn_restriction_penalty: float = Field(1e9, description="Prohibitive cost for illegal turn restrictions")
    one_way_violation_penalty: float = Field(1e9, description="Prohibitive cost for wrong-direction traversal")
    bridge_penalty: float = Field(1.1, description="Future bridge penalty factor")
    tunnel_penalty: float = Field(1.2, description="Future tunnel penalty factor")
    highway_penalty: float = Field(5.0, description="Penalty multiplier for high-speed highways when cycling")
