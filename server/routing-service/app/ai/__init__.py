"""
AI prepared interfaces package exports.
"""
from app.ai.traffic_prediction import ITrafficPredictionEngine
from app.ai.personalized_routing import IPersonalizedRoutingEngine
from app.ai.historical_learning import IHistoricalTrafficLearner
from app.ai.recommendation import IRouteRecommendationEngine

__all__ = [
    "ITrafficPredictionEngine",
    "IPersonalizedRoutingEngine",
    "IHistoricalTrafficLearner",
    "IRouteRecommendationEngine",
]
