import nodemailer from 'nodemailer';
import envConfig from '../config/env';
import logger from '../config/logger';
import { EmailOptions } from '../types';

// Create reusable transporter
const createTransporter = () => {
  if (envConfig.NODE_ENV === 'development' && !envConfig.SMTP_USER) {
    // Return a mock transporter for development
    logger.warn('SMTP credentials not configured. Using mock email service.');
    return {
      sendMail: async (options: any) => {
        logger.info(`📧 [MOCK] Email sent to ${options.to}: ${options.subject}`);
        logger.debug(`[MOCK] Email body: ${options.html.substring(0, 200)}...`);
        return { messageId: `mock-${Date.now()}` };
      },
    } as any;
  }

  return nodemailer.createTransport({
    host: envConfig.SMTP_HOST,
    port: envConfig.SMTP_PORT,
    secure: envConfig.SMTP_PORT === 465,
    auth: {
      user: envConfig.SMTP_USER,
      pass: envConfig.SMTP_PASS,
    },
  });
};

const transporter = createTransporter();

// Verify transporter connection
export const verifyEmailConnection = async (): Promise<boolean> => {
  try {
    if (envConfig.NODE_ENV === 'development' && !envConfig.SMTP_USER) {
      logger.info('✅ Mock email service is ready');
      return true;
    }
    await transporter.verify();
    logger.info('✅ Email service is ready');
    return true;
  } catch (error) {
    logger.error('❌ Email service connection failed:', error);
    return false;
  }
};

// Send email
export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const mailOptions = {
      from: `"Authentication System" <${envConfig.EMAIL_FROM}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`📧 Email sent to ${options.to}: ${options.subject}`);
    logger.debug(`Message ID: ${info.messageId}`);
  } catch (error) {
    logger.error(`❌ Failed to send email to ${options.to}:`, error);
    throw new Error('Failed to send email');
  }
};

// Send verification email
export const sendVerificationEmail = async (
  firstName: string,
  email: string,
  verificationLink: string
): Promise<void> => {
  const html = getVerificationEmailTemplate(firstName, verificationLink);
  await sendEmail({
    to: email,
    subject: 'Verify Your Email - Authentication System',
    html,
  });
};

// Send password reset email
export const sendPasswordResetEmail = async (
  firstName: string,
  email: string,
  resetLink: string
): Promise<void> => {
  const html = getResetPasswordEmailTemplate(firstName, resetLink);
  await sendEmail({
    to: email,
    subject: 'Password Reset - Authentication System',
    html,
  });
};

// Generate email verification HTML template
export const getVerificationEmailTemplate = (
  firstName: string,
  verificationLink: string
): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; color: #888; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Authentication System!</h1>
        </div>
        <div class="content">
          <h2>Hello ${firstName},</h2>
          <p>Thank you for registering! Please verify your email address by clicking the button below:</p>
          <div style="text-align: center;">
            <a href="${verificationLink}" class="button">Verify Email</a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #667eea;">${verificationLink}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Authentication System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Generate password reset HTML template
export const getResetPasswordEmailTemplate = (
  firstName: string,
  resetLink: string
): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; color: #888; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset</h1>
        </div>
        <div class="content">
          <h2>Hello ${firstName},</h2>
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          <div style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #f5576c;">${resetLink}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Authentication System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};