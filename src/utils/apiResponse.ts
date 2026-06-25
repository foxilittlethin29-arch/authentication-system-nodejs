import { Response } from 'express';
import { ApiResponse } from '../types';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  res.status(statusCode).json(response);
};

export const sendCreated = <T>(
  res: Response,
  data: T,
  message: string = 'Created successfully'
): void => {
  sendSuccess(res, data, message, 201);
};

export const sendError = (
  res: Response,
  message: string = 'Internal Server Error',
  statusCode: number = 500,
  errors?: any[]
): void => {
  const response: ApiResponse = {
    success: false,
    message,
    ...(errors && { errors }),
  };
  res.status(statusCode).json(response);
};

export const sendBadRequest = (
  res: Response,
  message: string = 'Bad Request',
  errors?: any[]
): void => {
  sendError(res, message, 400, errors);
};

export const sendUnauthorized = (
  res: Response,
  message: string = 'Unauthorized'
): void => {
  sendError(res, message, 401);
};

export const sendForbidden = (
  res: Response,
  message: string = 'Forbidden'
): void => {
  sendError(res, message, 403);
};

export const sendNotFound = (
  res: Response,
  message: string = 'Not Found'
): void => {
  sendError(res, message, 404);
};

export const sendConflict = (
  res: Response,
  message: string = 'Conflict'
): void => {
  sendError(res, message, 409);
};

export const sendTooManyRequests = (
  res: Response,
  message: string = 'Too many requests, please try again later'
): void => {
  sendError(res, message, 429);
};