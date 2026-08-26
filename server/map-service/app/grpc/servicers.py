from app.services.map_service import map_service
from app.utils.logger import logger


class PreparedMapServiceServicer:
    """
    Prepared gRPC Servicer Skeleton.
    Will inherit from generated map_service_pb2_grpc.MapServiceServicer when gRPC compilation is triggered.
    Prepared for low-latency IPC with Routing Service.
    """

    async def GetGraphVersion(self, request, context):
        """Handler for GetGraphVersion RPC."""
        version_data = map_service.get_version()
        logger.info(f"gRPC GetGraphVersion called by tenant={getattr(request, 'tenant_id', 'unknown')}")
        # Response mapping skeleton
        return {
            "version_id": version_data["version_id"],
            "region": version_data["region"],
            "node_count": version_data["node_count"],
            "edge_count": version_data["edge_count"],
            "loaded_at": version_data["loaded_at"]
        }

    async def GetNearestNode(self, request, context):
        """Handler for GetNearestNode RPC."""
        node_model, dist = map_service.find_nearest_node(request.location.latitude, request.location.longitude)
        return {
            "node_id": node_model.node_id,
            "latitude": node_model.latitude,
            "longitude": node_model.longitude,
            "is_intersection": node_model.is_intersection,
            "distance_meters": dist
        }

    async def GetNearestEdge(self, request, context):
        """Handler for GetNearestEdge RPC."""
        road_model, dist = map_service.find_nearest_edge(request.location.latitude, request.location.longitude)
        return {
            "u": road_model.u,
            "v": road_model.v,
            "name": road_model.name or "Unnamed Road",
            "road_type": road_model.road_type,
            "length_meters": road_model.length_meters,
            "distance_meters": dist
        }
