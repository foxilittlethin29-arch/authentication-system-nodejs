import { PrismaClient } from '@prisma/client';
import logger from './logger';

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'info' },
    { emit: 'event', level: 'warn' },
  ],
});

// Log database queries in development
prisma.$on('query', (e: any) => {
  logger.debug(`Query: ${e.query}`, { params: e.params, duration: `${e.duration}ms` });
});

prisma.$on('error', (e: any) => {
  logger.error(`Database error: ${e.message}`, { target: e.target });
});

prisma.$on('info', (e: any) => {
  logger.info(`Database info: ${e.message}`, { target: e.target });
});

prisma.$on('warn', (e: any) => {
  logger.warn(`Database warning: ${e.message}`, { target: e.target });
});

export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  logger.info('Database disconnected');
};

export default prisma;