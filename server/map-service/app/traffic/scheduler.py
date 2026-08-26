import asyncio
from typing import Optional
from app.config.settings import settings
from app.utils.logger import logger


class TrafficRefreshScheduler:
    """
    Background Task Scheduler for periodic automatic refresh of real-time traffic data.
    Ensures graph edges maintain fresh traffic speed and congestion metadata.
    """

    def __init__(self):
        self._task: Optional[asyncio.Task] = None
        self._running = False
        self.interval_seconds = settings.TRAFFIC_REFRESH_INTERVAL_SECONDS

    def start(self) -> None:
        """Start background traffic refresh task loop."""
        if self._running:
            logger.info("TrafficRefreshScheduler is already running.")
            return

        self._running = True
        self._task = asyncio.create_task(self._refresh_loop())
        logger.info(f"TrafficRefreshScheduler started with interval={self.interval_seconds} seconds.")

    async def _refresh_loop(self) -> None:
        while self._running:
            try:
                logger.info("Executing periodic background traffic refresh cycle...")
                # Periodic ingestion task placeholder logic
                await asyncio.sleep(self.interval_seconds)
            except asyncio.CancelledError:
                logger.info("Traffic refresh loop cancelled.")
                break
            except Exception as e:
                logger.error(f"Error in traffic refresh loop: {str(e)}")
                await asyncio.sleep(10.0)

    def stop(self) -> None:
        """Stop background refresh loop cleanly."""
        self._running = False
        if self._task and not self._task.done():
            self._task.cancel()
            logger.info("TrafficRefreshScheduler stopped.")


traffic_refresh_scheduler = TrafficRefreshScheduler()
