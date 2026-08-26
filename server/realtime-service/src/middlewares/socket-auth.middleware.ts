import { CustomSocket } from '../types/socket.types';
import { JwtUtil } from '../utils/jwt.util';
import { logger } from '../utils/logger';

export const socketAuthMiddleware = (socket: CustomSocket, next: (err?: Error) => void): void => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      logger.warn('Socket connection rejected: No authentication token provided', { socketId: socket.id });
      return next(new Error('Authentication error: Token required during handshake'));
    }

    const user = JwtUtil.verifyToken(token);

    // Attach user session data to socket instance
    socket.data = {
      user,
      subscribedChannels: new Set(),
      connectedAt: new Date(),
      lastPingAt: new Date(),
    };

    logger.info('Socket handshake authenticated successfully', {
      socketId: socket.id,
      userId: user.userId,
      tenantId: user.tenantId,
    });

    next();
  } catch (err: any) {
    logger.warn('Socket handshake authentication failed', { socketId: socket.id, error: err.message });
    next(new Error(`Authentication failed: ${err.message}`));
  }
};
