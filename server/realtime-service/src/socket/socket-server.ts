import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { getSocketServerConfig } from '../config/socket.config';
import { socketAuthMiddleware } from '../middlewares/socket-auth.middleware';
import { ConnectionHandler } from './connection-handler';
import { eventHandlers } from '../events/event-handlers';
import { CustomSocket } from '../types/socket.types';
import { logger } from '../utils/logger';

export class SocketServer {
  private static instance: SocketServer;
  private io: SocketIOServer | null = null;

  private constructor() {}

  public static getInstance(): SocketServer {
    if (!SocketServer.instance) {
      SocketServer.instance = new SocketServer();
    }
    return SocketServer.instance;
  }

  public initialize(httpServer: HttpServer): SocketIOServer {
    if (this.io) {
      return this.io;
    }

    const config = getSocketServerConfig();
    this.io = new SocketIOServer(httpServer, config);

    // Apply JWT handshake authentication middleware
    this.io.use((socket, next) => socketAuthMiddleware(socket as CustomSocket, next));

    // Connect Central Event Bus dispatcher to Socket.IO engine
    eventHandlers.initialize(this.io);

    // Bind connection lifecycle
    this.io.on('connection', (socket) => {
      ConnectionHandler.handleConnection(socket as CustomSocket);
    });

    logger.info('Socket.IO Realtime Engine initialized successfully');
    return this.io;
  }

  public getIO(): SocketIOServer {
    if (!this.io) {
      throw new Error('Socket.IO server has not been initialized');
    }
    return this.io;
  }
}

export const socketServer = SocketServer.getInstance();
