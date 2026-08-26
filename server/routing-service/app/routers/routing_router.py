"""
FastAPI APIRouter for Routing Service endpoints.
"""
from typing import List
from fastapi import APIRouter, status
from app.schemas.routing import (
    RouteRequest,
    RouteResponse,
    AlternativeRouteRequest,
    AlternativeRouteResponse,
    ValidationRequest,
    RouteValidationResponse,
    ETARequest,
    ETABreakdown,
    AlgorithmMetadata
)
from app.controllers.routing_controller import routing_controller

router = APIRouter(tags=["Routing"])


@router.post("/route", response_model=RouteResponse, status_code=status.HTTP_200_OK, summary="Compute Optimal Route")
def compute_route(request: RouteRequest):
    """Computes single optimal bike route based on origin, destination, profile, and heuristics."""
    return routing_controller.compute_route(request)


@router.post("/route/alternative", response_model=AlternativeRouteResponse, status_code=status.HTTP_200_OK, summary="Compute Alternative Routes")
def compute_alternative_routes(request: AlternativeRouteRequest):
    """Generates and ranks candidate alternative routes (Fastest, Balanced, Bike Friendly)."""
    return routing_controller.compute_alternative_routes(request)


@router.post("/route/validate", response_model=RouteValidationResponse, status_code=status.HTTP_200_OK, summary="Validate Route Feasibility")
def validate_route(request: ValidationRequest):
    """Validates origin/destination coordinates and graph connectivity."""
    return routing_controller.validate_route(request)


@router.post("/eta", response_model=ETABreakdown, status_code=status.HTTP_200_OK, summary="Compute Route ETA")
def compute_eta(request: ETARequest):
    """Calculates travel distance, duration, average speed, and traffic delay breakdowns."""
    return routing_controller.compute_eta(request)


@router.get("/algorithms", response_model=List[AlgorithmMetadata], status_code=status.HTTP_200_OK, summary="Get Algorithm Details")
def get_algorithms():
    """Returns metadata regarding active pathfinding search algorithms and heuristic options."""
    return routing_controller.get_algorithm_metadata()


@router.get("/health", status_code=status.HTTP_200_OK, summary="Health Check")
def check_health():
    """Service health and graph state diagnostic check."""
    return routing_controller.check_health()
