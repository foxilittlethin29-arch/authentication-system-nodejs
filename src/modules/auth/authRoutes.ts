import { Router } from 'express';
import * as authController from './authController';
import { authenticate } from '../../middleware/authMiddleware';
import { validate } from '../../middleware/validate';
import { authLimiter, passwordResetLimiter } from '../../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../validations/authValidation';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  authController.login
);

// POST /api/auth/logout
router.post(
  '/logout',
  authenticate,
  authController.logout
);

// POST /api/auth/refresh-token
router.post(
  '/refresh-token',
  authController.refreshToken
);

// GET /api/auth/profile
router.get(
  '/profile',
  authenticate,
  authController.getProfile
);

// POST /api/auth/change-password
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  passwordResetLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

// GET /api/auth/verify-email?token=xxx
router.get(
  '/verify-email',
  authController.verifyEmail
);

// POST /api/auth/resend-verification
router.post(
  '/resend-verification',
  authenticate,
  authController.resendVerification
);

export default router;