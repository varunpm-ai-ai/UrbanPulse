class MapServiceException(Exception):
    """Base exception class for Map Service domain errors."""
    def __init__(self, message: str, code: str = "INTERNAL_SERVER_ERROR", status_code: int = 500):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class InvalidCoordinatesError(MapServiceException):
    """Raised when latitude/longitude values fail boundary validation."""
    def __init__(self, message: str = "Invalid geographic coordinates provided"):
        super().__init__(message=message, code="INVALID_COORDINATES", status_code=400)


class GraphNotLoadedError(MapServiceException):
    """Raised when spatial operations are queried before the graph is loaded into memory."""
    def __init__(self, message: str = "Geographic road graph is currently uninitialized or reloading"):
        super().__init__(message=message, code="GRAPH_NOT_LOADED", status_code=503)


class ResourceNotFoundError(MapServiceException):
    """Raised when a requested road, node, or feature is not found."""
    def __init__(self, message: str = "Requested spatial resource was not found"):
        super().__init__(message=message, code="RESOURCE_NOT_FOUND", status_code=404)


class TrafficAPIError(MapServiceException):
    """Raised when TomTom Traffic API request fails or returns erroneous responses."""
    def __init__(self, message: str = "Failed to communicate with external TomTom Traffic API"):
        super().__init__(message=message, code="TRAFFIC_API_ERROR", status_code=502)


class RateLimitExceededError(MapServiceException):
    """Raised when client exceeds request volume quota."""
    def __init__(self, message: str = "Rate limit exceeded. Please slow down requests"):
        super().__init__(message=message, code="RATE_LIMIT_EXCEEDED", status_code=429)
