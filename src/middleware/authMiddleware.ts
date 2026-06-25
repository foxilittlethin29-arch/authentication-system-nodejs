import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtPayload } from '../types';
import { AppError } from './errorHandler';
import { sendUnauthorized } from '../utils/apiResponse';
import envConfig from '../config/env';

// Authenticate user by verifying JWT access token
export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendUnauthorized(res, 'Access denied. No token provided.');
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      sendUnauthorized(res, 'Access denied. No token provided.');
      return;
    }

    const decoded = jwt.verify(token, envConfig.JWT_ACCESS_TOKEN_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      sendUnauthorized(res, 'Token has expired.');
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      sendUnauthorized(res, 'Invalid token.');
      return;
    }
    next(error);
  }
};

// Authorize by role(s)
export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendUnauthorized(res, 'Not authenticated.');
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendUnauthorized(res, 'You do not have permission to access this resource.');
      return;
    }

    next();
  };
};

// Optional authentication - doesn't fail if no token
export const optionalAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, envConfig.JWT_ACCESS_TOKEN_SECRET) as JwtPayload;
        req.user = decoded;
      }
    }
  } catch {
    // Silently fail - user is just not authenticated
  }
  next();
};