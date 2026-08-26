import http from 'http';
import { createApp } from './app';
import { socketServer } from './socket/socket-server';
import { envConfig } from './config/env.config';
import { logger } from './utils/logger';

const app = createApp();
const server = http.createServer(app);

// Initialize Socket.IO engine attached to HTTP server
socketServer.initialize(server);

server.listen(envConfig.port, envConfig.host, () => {
  logger.info(`UrbanPulse Realtime Service running on http://${envConfig.host}:${envConfig.port}`);
  logger.info(`Environment: ${envConfig.nodeEnv}`);
});

// Graceful Shutdown Handler
const gracefulShutdown = (signal: string) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  server.close(() => {
    logger.info('HTTP & Socket.IO servers closed gracefully.');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled Promise Rejection', { reason: reason?.message || reason, stack: reason?.stack });
});

process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
  process.exit(1);
});
