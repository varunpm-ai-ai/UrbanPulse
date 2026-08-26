"""
Custom exception hierarchy for the UrbanPulse Routing Engine.
"""


class RoutingException(Exception):
    """Base exception for all routing engine errors."""
    def __init__(self, message: str, code: str = "ROUTING_ERROR", status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class InvalidCoordinatesException(RoutingException):
    """Raised when latitude/longitude coordinates are out of valid range."""
    def __init__(self, message: str = "Invalid coordinates provided. Latitude must be between -90 and 90, Longitude -180 to 180."):
        super().__init__(message, code="INVALID_COORDINATES", status_code=422)


class GraphUnavailableException(RoutingException):
    """Raised when road graph data cannot be retrieved from Map Service."""
    def __init__(self, message: str = "Road graph unavailable from Map Service."):
        super().__init__(message, code="GRAPH_UNAVAILABLE", status_code=503)


class NodeNotFoundException(RoutingException):
    """Raised when nearest node for coordinate cannot be resolved."""
    def __init__(self, message: str = "No nearest road network node found for coordinates."):
        super().__init__(message, code="NODE_NOT_FOUND", status_code=444)


class NoRouteFoundException(RoutingException):
    """Raised when A* search cannot find a valid path between source and target."""
    def __init__(self, message: str = "No valid route could be found between source and destination."):
        super().__init__(message, code="NO_ROUTE_FOUND", status_code=404)


class InvalidPreferenceException(RoutingException):
    """Raised when an invalid routing preference profile is specified."""
    def __init__(self, message: str = "Unsupported routing preference profile."):
        super().__init__(message, code="INVALID_PREFERENCE", status_code=400)


class RateLimitExceededException(RoutingException):
    """Raised when request rate exceeds allowed quota."""
    def __init__(self, message: str = "Rate limit exceeded. Please try again later."):
        super().__init__(message, code="RATE_LIMIT_EXCEEDED", status_code=429)
