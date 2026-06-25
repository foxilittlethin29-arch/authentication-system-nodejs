import app from './app';
import envConfig from './config/env';
import logger from './config/logger';
import { connectDatabase, disconnectDatabase } from './config/database';
import { verifyEmailConnection } from './services/emailService';

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Verify email service
    await verifyEmailConnection();

    // Start server
    const server = app.listen(envConfig.PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════════════════╗
║            🚀 Authentication System Server              ║
╠══════════════════════════════════════════════════════════╣
║  Environment : ${envConfig.NODE_ENV.padEnd(37)}║
║  Port        : ${String(envConfig.PORT).padEnd(37)}║
║  API         : http://localhost:${String(envConfig.PORT).padEnd(17)}/api ║
║  Docs        : http://localhost:${String(envConfig.PORT).padEnd(17)}/api-docs ║
╚══════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`📥 ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        logger.info('👋 Server shut down complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('⚠️ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();