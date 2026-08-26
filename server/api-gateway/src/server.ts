import { Server } from 'http';
import { createApp } from './app.js';
import { env, logger, connectDatabase, disconnectDatabase } from './config/index.js';

const app = createApp();
let server: Server;

async function startServer(): Promise<void> {
  try {
    // Fail fast / validate DB connection on startup
    await connectDatabase();

    server = app.listen(env.PORT, () => {
      logger.info(
        `🚀 UrbanPulse API Gateway operational on port ${env.PORT} [Environment: ${env.NODE_ENV}]`
      );
      logger.info(`🌐 Health check endpoint active at http://localhost:${env.PORT}/health`);
    });
  } catch (error) {
    logger.error('❌ Failed to start UrbanPulse API Gateway:', error);
    process.exit(1);
  }
}

// Graceful Shutdown Handler
async function gracefulShutdown(signal: string): Promise<void> {
  logger.info(`⚠️ Received ${signal}. Initiating graceful shutdown sequence...`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed. Cleaning up database connections...');
      await disconnectDatabase();
      logger.info('Graceful shutdown completed successfully. Exiting process.');
      process.exit(0);
    });

    // Force shutdown after 10 seconds if connections hang
    setTimeout(() => {
      logger.error('Could not close connections in time, forcing process exit.');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Promise Rejection caught:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception caught:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle termination signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();
