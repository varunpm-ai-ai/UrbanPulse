from app.utils.logger import logger


class PreparedRoutingServiceClient:
    """
    Prepared gRPC Client wrapper for notifying or communicating with upstream Routing Service.
    Prepared for future gRPC channel setup.
    """

    def __init__(self, target_address: str = "localhost:50051"):
        self.target_address = target_address
        self._channel = None

    async def notify_graph_updated(self, version_id: str, region: str) -> bool:
        """
        Notify Routing Service that a new graph version has been hot-swapped into memory.
        """
        logger.info(f"Notification stub: Graph updated to version '{version_id}' for target='{self.target_address}'")
        return True
