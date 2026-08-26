"""
Prepared Interface for Future AI Historical Traffic Learner.
"""
from abc import ABC, abstractmethod


class IHistoricalTrafficLearner(ABC):
    """Interface for learning historical time-of-day traffic patterns."""

    @abstractmethod
    def get_historical_congestion(self, edge_id: str, day_of_week: int, hour_of_day: int) -> float:
        """Returns baseline historical congestion factor (0.0 to 1.0)."""
        pass
