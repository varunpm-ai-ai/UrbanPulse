import { CustomSocket } from '../types/socket.types';
import { sessionRepository } from '../repositories/session.repository';
import { logger } from '../utils/logger';

export class SocketHeartbeat {
  /**
   * Registers ping/pong handlers for client-side custom heartbeats
   */
  public static attachHeartbeat(socket: CustomSocket): void {
    socket.on('ping_custom', (ack) => {
      const now = new Date();
      socket.data.lastPingAt = now;
      sessionRepository.updateLastPing(socket.id, now);

      logger.debug('Received custom heartbeat ping', { socketId: socket.id });

      if (typeof ack === 'function') {
        ack({ pong: true, timestamp: now.getTime() });
      } else {
        socket.emit('pong_custom', { timestamp: now.getTime() });
      }
    });
  }
}
