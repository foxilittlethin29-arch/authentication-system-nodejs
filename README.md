# Authentication System

A production-ready Authentication System built with **Node.js**, **Express.js**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, **JWT**, and **Nodemailer**.

## 📋 Features

### Authentication
- ✅ User Registration with email verification
- ✅ User Login with JWT tokens
- ✅ JWT Access Token (short-lived)
- ✅ JWT Refresh Token (long-lived, HTTP-only cookie)
- ✅ Logout (invalidate refresh token)
- ✅ Get Current User Profile
- ✅ Change Password
- ✅ Forgot Password (email reset link)
- ✅ Reset Password
- ✅ Email Verification
- ✅ Resend Verification Email
- ✅ Role-based Access Control (Admin/User)

### Security
- 🛡️ Password hashing with bcrypt (12 rounds)
- 🛡️ JWT authentication with access/refresh token strategy
- 🛡️ Helmet for HTTP headers security
- 🛡️ CORS configuration
- 🛡️ Rate limiting (general, auth, password reset)
- 🛡️ Input validation with Zod
- 🛡️ SQL injection protection via Prisma ORM
- 🛡️ HTTP-only cookies for refresh tokens
- 🛡️ Request body size limiting

### Architecture
- 🏗️ Clean Architecture with MVC pattern
- 📁 Modular folder structure
- 🔧 Environment variable configuration
- 🎯 Centralized error handling
- 📝 Request validation using Zod
- 📊 Logging with Winston
- 📚 Swagger API documentation

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| TypeScript | Programming language (strict mode) |
| PostgreSQL | Database |
| Prisma ORM | Database ORM |
| JWT (jsonwebtoken) | Token-based authentication |
| bcryptjs | Password hashing |
| Nodemailer | Email sending |
| Zod | Request validation |
| Winston | Logging |
| Swagger | API documentation |
| Docker | Containerization |

## 📁 Project Structure

```
src/
├── config/             # Configuration files
│   ├── database.ts     # Prisma database connection
│   ├── env.ts          # Environment variables
│   ├── logger.ts       # Winston logger
│   └── swagger.ts      # Swagger API docs
├── middleware/          # Express middleware
│   ├── authMiddleware.ts
│   ├── errorHandler.ts
│   ├── rateLimiter.ts
│   └── validate.ts
├── modules/            # Feature modules
│   └── auth/           # Authentication module
│       ├── authController.ts
│       ├── authRoutes.ts
│       └── authService.ts
├── routes/             # Route definitions
├── services/           # Business logic services
│   └── emailService.ts
├── types/              # TypeScript types
├── utils/              # Utility functions
│   └── apiResponse.ts
├── validations/        # Zod validation schemas
│   └── authValidation.ts
├── app.ts              # Express app setup
└── server.ts           # Server entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd authentication-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   - Database connection string
   - JWT secrets
   - SMTP credentials (or leave empty for mock email in development)

4. **Set up the database**
   ```bash
   # Push schema to database
   npm run prisma:push

   # Generate Prisma client
   npm run prisma:generate

   # Seed with test data
   npm run seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the API**
   - API: http://localhost:5000/api
   - Health: http://localhost:5000/api/health
   - Docs: http://localhost:5000/api-docs

### Docker Setup

```bash
# Build and start containers
npm run docker:up

# Run database migrations
docker exec auth-app npx prisma db push

# Seed database
docker exec auth-app npx ts-node prisma/seed.ts
```

## 📬 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| POST | `/api/auth/refresh-token` | Refresh access token | No |
| GET | `/api/auth/profile` | Get current user profile | Yes |
| POST | `/api/auth/change-password` | Change password | Yes |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password | No |
| GET | `/api/auth/verify-email` | Verify email address | No |
| POST | `/api/auth/resend-verification` | Resend verification email | Yes |
| GET | `/api/health` | Health check | No |

## 🧪 Test Accounts

After running the seed script:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@authsystem.com | Admin@123 |
| User | user@authsystem.com | User@123 |

## 📚 API Documentation

Interactive Swagger documentation is available at:

```
http://localhost:5000/api-docs
```

## 🔒 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | development |
| `PORT` | Server port | 5000 |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_ACCESS_TOKEN_SECRET` | JWT access token secret | - |
| `JWT_REFRESH_TOKEN_SECRET` | JWT refresh token secret | - |
| `JWT_ACCESS_TOKEN_EXPIRES_IN` | Access token expiry | 15m |
| `JWT_REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiry | 7d |
| `SMTP_HOST` | SMTP server host | smtp.gmail.com |
| `SMTP_PORT` | SMTP server port | 587 |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASS` | SMTP password | - |
| `EMAIL_FROM` | Email sender address | noreply@authsystem.com |
| `CLIENT_URL` | Client application URL | http://localhost:3000 |
| `BCRYPT_SALT_ROUNDS` | Password hash rounds | 12 |

## 🐳 Docker

### Services
- **PostgreSQL 16**: Database
- **App**: Node.js application

### Commands
```bash
# Start services
cd docker && docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild app
docker-compose build app
```

## 🛡️ Security Best Practices

1. **Password Security**: bcrypt with 12 salt rounds
2. **JWT Strategy**: Short-lived access tokens + long-lived refresh tokens
3. **HTTP-only Cookies**: Refresh tokens stored in secure cookies
4. **Rate Limiting**: Protects against brute force attacks
5. **Input Validation**: Zod schemas validate all inputs
6. **SQL Injection**: Prisma ORM provides parameterized queries
7. **HTTP Headers**: Helmet sets secure HTTP headers
8. **CORS**: Configured for specific origins
9. **Error Handling**: No sensitive info leaked in production
10. **Body Size Limit**: 10kb request body limit

## 📝 License

MIT

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!