import { CustomSocket } from '../types/socket.types';
import { PresenceService } from '../services/presence.service';
import { SocketHeartbeat } from './heartbeat';
import { SocketEventRouter } from './event-router';
import { SocketRateLimiter } from '../middlewares/rate-limit.middleware';
import { logger } from '../utils/logger';

export class ConnectionHandler {
  /**
   * Called upon successful socket connection and JWT handshake verification
   */
  public static async handleConnection(socket: CustomSocket): Promise<void> {
    const { userId, tenantId, sessionId } = socket.data.user;

    logger.info('Handling new socket connection', {
      socketId: socket.id,
      userId,
      tenantId,
      recovered: socket.recovered,
    });

    try {
      // Register presence state & join tenant/user isolated rooms
      await PresenceService.handleConnection(socket);

      // Attach heartbeat ping/pong listener
      SocketHeartbeat.attachHeartbeat(socket);

      // Register clean event handlers
      SocketEventRouter.registerEvents(socket);

      // Notify client of successful authentication
      socket.emit('authenticated', {
        userId,
        tenantId,
        sessionId,
      });

      // Handle socket connection recovery state
      if (socket.recovered) {
        logger.info('Socket connection state recovered successfully', { socketId: socket.id });
        socket.emit('session_restored', {
          sessionId,
          restoredChannels: Array.from(socket.data.subscribedChannels),
        });
      }

      // Disconnect lifecycle handler
      socket.on('disconnect', async (reason) => {
        logger.info('Socket disconnecting', { socketId: socket.id, reason });
        SocketRateLimiter.cleanupSocket(socket.id);
        await PresenceService.handleDisconnection(socket, reason);
      });

    } catch (err: any) {
      logger.error('Error initializing socket connection state', { socketId: socket.id, error: err.message });
      socket.emit('error', { code: 'CONNECTION_INIT_ERROR', message: 'Failed to initialize session' });
      socket.disconnect(true);
    }
  }
}
