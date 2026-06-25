import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface EnvConfig {
  // Server
  NODE_ENV: string;
  PORT: number;

  // Database
  DATABASE_URL: string;

  // JWT
  JWT_ACCESS_TOKEN_SECRET: string;
  JWT_REFRESH_TOKEN_SECRET: string;
  JWT_ACCESS_TOKEN_EXPIRES_IN: string;
  JWT_REFRESH_TOKEN_EXPIRES_IN: string;

  // Email
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  EMAIL_FROM: string;

  // Client
  CLIENT_URL: string;

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;

  // Cookie
  COOKIE_SECRET: string;

  // Logging
  LOG_LEVEL: string;
  LOG_FILE_PATH: string;

  // Encryption
  BCRYPT_SALT_ROUNDS: number;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const envConfig: EnvConfig = {
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  PORT: parseInt(getEnvVar('PORT', '5000'), 10),

  DATABASE_URL: getEnvVar('DATABASE_URL'),

  JWT_ACCESS_TOKEN_SECRET: getEnvVar('JWT_ACCESS_TOKEN_SECRET'),
  JWT_REFRESH_TOKEN_SECRET: getEnvVar('JWT_REFRESH_TOKEN_SECRET'),
  JWT_ACCESS_TOKEN_EXPIRES_IN: getEnvVar('JWT_ACCESS_TOKEN_EXPIRES_IN', '15m'),
  JWT_REFRESH_TOKEN_EXPIRES_IN: getEnvVar('JWT_REFRESH_TOKEN_EXPIRES_IN', '7d'),

  SMTP_HOST: getEnvVar('SMTP_HOST', 'smtp.gmail.com'),
  SMTP_PORT: parseInt(getEnvVar('SMTP_PORT', '587'), 10),
  SMTP_USER: getEnvVar('SMTP_USER', ''),
  SMTP_PASS: getEnvVar('SMTP_PASS', ''),
  EMAIL_FROM: getEnvVar('EMAIL_FROM', 'noreply@authsystem.com'),

  CLIENT_URL: getEnvVar('CLIENT_URL', 'http://localhost:3000'),

  RATE_LIMIT_WINDOW_MS: parseInt(getEnvVar('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(getEnvVar('RATE_LIMIT_MAX_REQUESTS', '100'), 10),

  COOKIE_SECRET: getEnvVar('COOKIE_SECRET', 'cookie-secret'),

  LOG_LEVEL: getEnvVar('LOG_LEVEL', 'debug'),
  LOG_FILE_PATH: getEnvVar('LOG_FILE_PATH', 'logs/app.log'),

  BCRYPT_SALT_ROUNDS: parseInt(getEnvVar('BCRYPT_SALT_ROUNDS', '12'), 10),
};

export default envConfig;