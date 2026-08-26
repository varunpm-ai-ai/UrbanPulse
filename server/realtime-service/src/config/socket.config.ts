import { ServerOptions } from 'socket.io';
import { envConfig } from './env.config';

export const getSocketServerConfig = (): Partial<ServerOptions> => {
  return {
    cors: {
      origin: envConfig.corsOrigin === '*' ? '*' : envConfig.corsOrigin.split(','),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingInterval: envConfig.socketPingIntervalMs,
    pingTimeout: envConfig.socketPingTimeoutMs,
    connectTimeout: envConfig.socketConnectTimeoutMs,
    maxHttpBufferSize: envConfig.socketMaxHttpBufferSize,
    transports: ['websocket', 'polling'],
    allowUpgrades: true,
    connectionStateRecovery: {
      maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutes connection recovery window
      skipMiddlewares: false,
    },
  };
};
