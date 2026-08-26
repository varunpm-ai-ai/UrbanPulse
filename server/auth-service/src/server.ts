import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { logger } from './utils/logger.js';
import { AuthGrpcServer } from './grpc/auth.grpc-server.js';

let httpServer: any;
let grpcServer: AuthGrpcServer;

const startServer = async (): Promise<void> => {
  // Connect to MongoDB
  await connectDatabase();

  // Initialize and start gRPC Server
  grpcServer = new AuthGrpcServer();
  grpcServer.start(env.GRPC_PORT);

  // Start HTTP Server
  httpServer = app.listen(env.PORT, () => {
    logger.info(`🚀 ${env.APP_NAME} HTTP Server listening on port ${env.PORT} [Environment: ${env.NODE_ENV}]`);
  });
};

const handleGracefulShutdown = async (signal: string) => {
  logger.warn(`Received ${signal}. Initiating graceful shutdown...`);

  if (httpServer) {
    httpServer.close(async () => {
      logger.info('HTTP Server closed');
      if (grpcServer) {
        await grpcServer.shutdown();
      }
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled Rejection at Promise:', reason);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception thrown:', error);
  process.exit(1);
});

startServer();
