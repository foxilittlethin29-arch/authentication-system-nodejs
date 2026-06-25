import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../../config/database';
import envConfig from '../../config/env';
import logger from '../../config/logger';
import { AppError } from '../../middleware/errorHandler';
import { JwtPayload, TokenPair } from '../../types';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from '../../services/emailService';
import {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from '../../validations/authValidation';

// Generate access token
const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, envConfig.JWT_ACCESS_TOKEN_SECRET, {
    expiresIn: envConfig.JWT_ACCESS_TOKEN_EXPIRES_IN,
  } as jwt.SignOptions);
};

// Generate refresh token
const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, envConfig.JWT_REFRESH_TOKEN_SECRET, {
    expiresIn: envConfig.JWT_REFRESH_TOKEN_EXPIRES_IN,
  } as jwt.SignOptions);
};

// Generate both tokens
const generateTokenPair = (payload: JwtPayload): TokenPair => {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  return { accessToken, refreshToken };
};

// Verify refresh token
const verifyRefreshToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, envConfig.JWT_REFRESH_TOKEN_SECRET) as JwtPayload;
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', 401);
  }
};

// --- Auth Service Methods ---

// Register a new user
export const registerUser = async (input: RegisterInput) => {
  const { firstName, lastName, email, password } = input;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, envConfig.BCRYPT_SALT_ROUNDS);

  // Generate verification token
  const verificationToken = uuidv4();

  // Create user
  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashedPassword,
      verificationToken,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Send verification email
  const verificationLink = `${envConfig.CLIENT_URL}/verify-email?token=${verificationToken}`;
  await sendVerificationEmail(firstName, email, verificationLink);

  // Generate tokens
  const tokenPair = generateTokenPair({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Save refresh token to user record
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokenPair.refreshToken },
  });

  logger.info(`✅ User registered: ${email}`);

  return {
    user,
    tokens: tokenPair,
  };
};

// Login user
export const loginUser = async (input: LoginInput) => {
  const { email, password } = input;

  // Find user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate tokens
  const tokenPair = generateTokenPair({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Save refresh token
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokenPair.refreshToken },
  });

  logger.info(`✅ User logged in: ${email}`);

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    tokens: tokenPair,
  };
};

// Logout user
export const logoutUser = async (userId: string) => {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
  logger.info(`✅ User logged out: ${userId}`);
};

// Refresh access token
export const refreshAccessToken = async (refreshToken: string) => {
  // Verify the refresh token
  const decoded = verifyRefreshToken(refreshToken);

  // Check if user still has this refresh token
  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user || user.refreshToken !== refreshToken) {
    throw new AppError('Invalid refresh token', 401);
  }

  // Generate new token pair
  const tokenPair = generateTokenPair({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Update refresh token in database
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokenPair.refreshToken },
  });

  logger.info(`✅ Token refreshed for user: ${user.email}`);

  return tokenPair;
};

// Get current user profile
export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

// Change password
export const changePassword = async (userId: string, input: ChangePasswordInput) => {
  const { currentPassword, newPassword } = input;

  // Get user with password
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, envConfig.BCRYPT_SALT_ROUNDS);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  logger.info(`✅ Password changed for user: ${user.email}`);
};

// Forgot password
export const forgotPassword = async (input: ForgotPasswordInput) => {
  const { email } = input;

  // Find user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal if email exists or not
    return;
  }

  // Generate reset token
  const resetToken = uuidv4();

  // Save reset token to user (with expiry - we'll store it in the field)
  await prisma.user.update({
    where: { id: user.id },
    data: { resetPasswordToken: resetToken },
  });

  // Send reset email
  const resetLink = `${envConfig.CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendPasswordResetEmail(user.firstName, email, resetLink);

  logger.info(`📧 Password reset email sent to: ${email}`);
};

// Reset password
export const resetPassword = async (input: ResetPasswordInput) => {
  const { token, password } = input;

  // Find user with this reset token
  const user = await prisma.user.findFirst({
    where: { resetPasswordToken: token },
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, envConfig.BCRYPT_SALT_ROUNDS);

  // Update password and clear reset token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
    },
  });

  logger.info(`✅ Password reset completed for user: ${user.email}`);
};

// Verify email
export const verifyEmail = async (token: string) => {
  // Find user with this verification token
  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  if (user.isVerified) {
    throw new AppError('Email already verified', 400);
  }

  // Update user as verified
  await prisma.user.update({
    where: { id: user.id },
    data: {
      isVerified: true,
      verificationToken: null,
    },
  });

  logger.info(`✅ Email verified for user: ${user.email}`);
};

// Resend verification email
export const resendVerification = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.isVerified) {
    throw new AppError('Email already verified', 400);
  }

  // Generate new verification token
  const verificationToken = uuidv4();

  // Save new token
  await prisma.user.update({
    where: { id: userId },
    data: { verificationToken },
  });

  // Send verification email
  const verificationLink = `${envConfig.CLIENT_URL}/verify-email?token=${verificationToken}`;
  await sendVerificationEmail(user.firstName, user.email, verificationLink);

  logger.info(`📧 Verification email resent to: ${user.email}`);
};