"""
Prepared Interface for Future AI Traffic Prediction Engine.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any


class ITrafficPredictionEngine(ABC):
    """Interface for machine learning models predicting short-term traffic speeds."""

    @abstractmethod
    def predict_edge_speeds(self, edge_ids: list, forecast_horizon_minutes: int) -> Dict[str, float]:
        """Predict future speeds for edges N minutes ahead."""
        pass
