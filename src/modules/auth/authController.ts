import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as authService from './authService';
import { sendSuccess, sendCreated } from '../../utils/apiResponse';
import {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from '../../validations/authValidation';

// Cookie configuration for refresh token
const REFRESH_TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/auth',
};

// Register
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as RegisterInput;
    const result = await authService.registerUser(input);

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', result.tokens.refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

    sendCreated(res, {
      user: result.user,
      accessToken: result.tokens.accessToken,
    }, 'Registration successful. Please check your email to verify your account.');
  } catch (error) {
    next(error);
  }
};

// Login
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as LoginInput;
    const result = await authService.loginUser(input);

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', result.tokens.refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

    sendSuccess(res, {
      user: result.user,
      accessToken: result.tokens.accessToken,
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// Logout
export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    await authService.logoutUser(userId);

    // Clear refresh token cookie
    res.clearCookie('refreshToken', { path: '/api/auth' });

    sendSuccess(res, null, 'Logout successful');
  } catch (error) {
    next(error);
  }
};

// Refresh token
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get refresh token from cookie or request body
    const token = req.cookies?.refreshToken || req.body.refreshToken;

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    const tokens = await authService.refreshAccessToken(token);

    // Set new refresh token as HTTP-only cookie
    res.cookie('refreshToken', tokens.refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

    sendSuccess(res, {
      accessToken: tokens.accessToken,
    }, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
};

// Get profile
export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const profile = await authService.getProfile(userId);

    sendSuccess(res, { user: profile }, 'Profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// Change password
export const changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const input = req.body as ChangePasswordInput;

    await authService.changePassword(userId, input);

    sendSuccess(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

// Forgot password
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as ForgotPasswordInput;
    await authService.forgotPassword(input);

    sendSuccess(res, null, 'If the email exists, a password reset link has been sent.');
  } catch (error) {
    next(error);
  }
};

// Reset password
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as ResetPasswordInput;
    await authService.resetPassword(input);

    sendSuccess(res, null, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};

// Verify email
export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.query as { token: string };
    await authService.verifyEmail(token);

    sendSuccess(res, null, 'Email verified successfully');
  } catch (error) {
    next(error);
  }
};

// Resend verification email
export const resendVerification = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    await authService.resendVerification(userId);

    sendSuccess(res, null, 'Verification email sent. Please check your inbox.');
  } catch (error) {
    next(error);
  }
};