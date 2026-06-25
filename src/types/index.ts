import { Request } from 'express';
import { Role } from '@prisma/client';

// User payload stored in JWT
export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

// Authenticated request with user info
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Token types
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// Email options
export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Cookie options
export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  maxAge: number;
  path: string;
}