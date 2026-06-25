import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec, swaggerOptions } from './config/swagger';
import routes from './routes';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import logger from './config/logger';
import envConfig from './config/env';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: envConfig.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Compression middleware
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser
app.use(cookieParser(envConfig.COOKIE_SECRET));

// Request logging
if (envConfig.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: { write: (message: string) => logger.info(message.trim()) },
  }));
}

// Rate limiting
app.use('/api', apiLimiter);

// API routes
app.use('/api', routes);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

// Health check
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication System API',
    version: '1.0.0',
    docs: '/api-docs',
  });
});

// Not found handler
app.use(notFoundHandler);

// Global error handler
app.use(globalErrorHandler);

export default app;