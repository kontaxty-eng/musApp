# JWT Authentication Implementation Guide

## Overview

This document describes the JWT (JSON Web Token) authentication system implemented in the MusApp full-stack application.

## Architecture

### Token Strategy

- **Access Token**: Short-lived (15 minutes), used for authenticated API requests
- **Refresh Token**: Long-lived (7 days), used to obtain new access tokens
- **Storage**: LocalStorage (frontend) and bcrypt-hashed in database (backend)

### Security Features

- Passwords hashed with bcrypt (10 rounds)
- Refresh tokens hashed in database
- JWT secrets configurable via environment variables
- Automatic token refresh on 401 errors
- Protected routes with auth guards

## Backend Implementation

### New Files Created

1. **JWT Strategies**
   - `src/auth/strategies/jwt.strategy.ts` - Access token validation
   - `src/auth/strategies/jwt-refresh.strategy.ts` - Refresh token validation

2. **Auth Guards**
   - `src/auth/guards/jwt-auth.guard.ts` - Protect routes requiring access token
   - `src/auth/guards/jwt-refresh.guard.ts` - Protect refresh endpoint

### Updated Files

1. **User Entity** (`src/users/user.entity.ts`)
   - Added `refreshToken` field (nullable, excluded from responses)

2. **Auth Module** (`src/auth/auth.module.ts`)
   - Imported JwtModule with configuration
   - Added PassportModule
   - Registered JWT strategies

3. **Auth Service** (`src/auth/auth.service.ts`)
   - `login()` - Generates tokens and stores refresh token
   - `refreshTokens()` - Validates refresh token and issues new tokens
   - `logout()` - Clears refresh token from database
   - `generateTokens()` - Creates access and refresh tokens
   - `updateRefreshToken()` - Hashes and saves refresh token

4. **Auth Controller** (`src/auth/auth.controller.ts`)
   - `POST /auth/login` - Returns access token, refresh token, and user data
   - `POST /auth/refresh` - Refreshes tokens (requires valid refresh token)
   - `POST /auth/logout` - Invalidates refresh token (protected)
   - `GET /auth/me` - Returns current user info (protected)

### Environment Variables

Added to `.env` and `.env.example`:

```env
JWT_SECRET=your-secret-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production
```

### API Endpoints

#### Login

```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}

# Response:
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "isVerified": true
  }
}
```

#### Refresh Tokens

```bash
POST /auth/refresh
Authorization: Bearer {refresh_token}

# Response:
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci..."
}
```

#### Get Current User (Protected)

```bash
GET /auth/me
Authorization: Bearer {access_token}

# Response:
{
  "userId": "uuid",
  "email": "user@example.com"
}
```

#### Logout (Protected)

```bash
POST /auth/logout
Authorization: Bearer {access_token}

# Response:
{
  "message": "Logged out successfully"
}
```

## Frontend Implementation

### New Files Created

1. **HTTP Interceptor**
   - `src/app/interceptors/auth.interceptor.ts`
   - Automatically adds Authorization header to requests
   - Handles 401 errors by refreshing tokens
   - Retries failed requests with new token

2. **Auth Guard**
   - `src/app/guards/auth.guard.ts`
   - Protects routes requiring authentication
   - Redirects to login with return URL

3. **Dashboard Component**
   - `src/app/components/dashboard/*`
   - Protected route demonstrating auth
   - Displays user info
   - Logout functionality

### Updated Files

1. **Auth Service** (`src/app/services/auth.ts`)
   - `login()` - Stores tokens and user data
   - `refreshToken()` - Gets new tokens using refresh token
   - `logout()` - Clears tokens and user data
   - `getAccessToken()` - Retrieves access token
   - `getRefreshToken()` - Retrieves refresh token
   - `isAuthenticated()` - Checks if user is logged in
   - `getCurrentUser()` - Returns current user from observable

2. **App Config** (`src/app/app.config.ts`)
   - Added `authInterceptor` to HTTP client configuration

3. **Routes** (`src/app/app.routes.ts`)
   - Added `/dashboard` route with `authGuard`
   - Default route redirects to dashboard
   - Unauthenticated users redirected to login

4. **Login Component** (`src/app/components/login/login.ts`)
   - Stores tokens automatically via auth service
   - Navigates to dashboard (or returnUrl) on success
   - Updated to handle new response format

## Token Flow

### Login Flow

1. User submits email/password
2. Backend validates credentials
3. Backend generates access token (15min) and refresh token (7d)
4. Backend hashes and stores refresh token in database
5. Backend returns both tokens + user data
6. Frontend stores tokens in localStorage
7. Frontend navigates to dashboard

### Authenticated Request Flow

1. Frontend makes API request
2. Interceptor adds `Authorization: Bearer {access_token}` header
3. Backend validates token via JWT strategy
4. Request proceeds if valid

### Token Refresh Flow

1. Access token expires
2. API returns 401 Unauthorized
3. Interceptor catches 401 error
4. Interceptor calls `/auth/refresh` with refresh token
5. Backend validates refresh token
6. Backend generates new access and refresh tokens
7. Frontend stores new tokens
8. Interceptor retries original request with new access token

### Logout Flow

1. User clicks logout
2. Frontend calls `/auth/logout` with access token
3. Backend clears refresh token from database
4. Frontend clears tokens from localStorage
5. Frontend redirects to login page

## Security Considerations

### Current Implementation

- ✅ Passwords hashed with bcrypt
- ✅ Refresh tokens hashed in database
- ✅ JWT secrets configurable
- ✅ Short-lived access tokens (15 minutes)
- ✅ CORS enabled for frontend origin
- ✅ Validation pipes on all endpoints

### Production Recommendations

- 🔐 Use strong, random JWT secrets (32+ characters)
- 🔐 Store refresh tokens in httpOnly cookies instead of localStorage
- 🔐 Implement HTTPS only in production
- 🔐 Add rate limiting on auth endpoints
- 🔐 Implement refresh token rotation
- 🔐 Add token blacklist for immediate logout
- 🔐 Consider shorter access token lifetime for sensitive operations
- 🔐 Add IP address and user agent validation
- 🔐 Implement 2FA for additional security

## Testing

### Backend Tests

Run unit tests:

```bash
cd backend
npm test
```

Test login endpoint:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'
```

Test protected endpoint:

```bash
curl -H "Authorization: Bearer {access_token}" \
  http://localhost:3000/auth/me
```

Test refresh:

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Authorization: Bearer {refresh_token}"
```

### Frontend Tests

Run tests:

```bash
cd frontend
npm test
```

### Manual Testing

1. Register a new user at http://localhost:4200/register
2. Verify email (get link from backend logs)
3. Login at http://localhost:4200/login
4. Access dashboard (redirects if not authenticated)
5. Open DevTools → Application → LocalStorage to see tokens
6. Logout and verify tokens are cleared

## Troubleshooting

### "Cannot find module 'passport-jwt'"

Rebuild backend container:

```bash
docker-compose down backend
docker-compose up -d --build backend
```

### Tokens not persisting

Check browser console for errors. Verify localStorage is enabled.

### 401 Errors

- Check if access token is expired (valid for 15 minutes)
- Verify JWT_SECRET matches between token generation and validation
- Check if user's refresh token was cleared (logout or db reset)

### Infinite redirect loop

- Check if auth guard is on login route
- Verify returnUrl is being set correctly
- Check browser console for navigation errors

## Migration from Old System

If migrating from the previous non-JWT system:

1. Update all API calls to expect tokens instead of user objects
2. Remove old session-based logic
3. Clear old user data from localStorage
4. Update protected route guards
5. Test all authentication flows

## Dependencies

### Backend

- `@nestjs/jwt` - JWT service
- `@nestjs/passport` - Passport integration
- `passport-jwt` - JWT strategy for Passport
- `@types/passport-jwt` - TypeScript types

### Frontend

- No additional dependencies (uses built-in HTTP interceptors)

## Files Changed Summary

### Backend (11 files)

- ✅ src/auth/auth.service.ts
- ✅ src/auth/auth.controller.ts
- ✅ src/auth/auth.module.ts
- ✅ src/auth/strategies/jwt.strategy.ts (new)
- ✅ src/auth/strategies/jwt-refresh.strategy.ts (new)
- ✅ src/auth/guards/jwt-auth.guard.ts (new)
- ✅ src/auth/guards/jwt-refresh.guard.ts (new)
- ✅ src/users/user.entity.ts
- ✅ .env
- ✅ .env.example
- ✅ package.json

### Frontend (9 files)

- ✅ src/app/services/auth.ts
- ✅ src/app/components/login/login.ts
- ✅ src/app/components/dashboard/dashboard.ts (new)
- ✅ src/app/components/dashboard/dashboard.html (new)
- ✅ src/app/components/dashboard/dashboard.scss (new)
- ✅ src/app/interceptors/auth.interceptor.ts (new)
- ✅ src/app/guards/auth.guard.ts (new)
- ✅ src/app/app.config.ts
- ✅ src/app/app.routes.ts

## Next Steps

Consider implementing:

- Password reset flow
- Email change verification
- Account deletion
- User profile updates
- Admin roles and permissions
- Audit logs for security events
