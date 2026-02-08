# MusApp - Full-Stack Application

A modern full-stack application built with Angular and NestJS with user registration and email verification, fully containerized with Docker.

## 🏗️ Architecture

- **Frontend**: Angular 21 with TypeScript and SCSS
- **Backend**: NestJS (Node.js framework) with TypeScript
- **Database**: PostgreSQL 16 with TypeORM
- **Authentication**: JWT-based authentication with refresh tokens
- **Email**: Nodemailer with Ethereal (dev) / SMTP (production)
- **Containerization**: Docker with multi-stage builds
- **Orchestration**: Docker Compose for easy development and deployment

## ✨ Features

- ✅ User registration with email verification
- ✅ JWT authentication with access & refresh tokens
- ✅ Automatic token refresh on expiration
- ✅ Protected routes with auth guards
- ✅ User dashboard with personal info management
- ✅ CRUD operations for user infos (notes/items)
- ✅ Real-time form validation
- ✅ Password validation and hashing (bcrypt)
- ✅ Email verification workflow
- ✅ Responsive UI with gradient design
- ✅ Form validation (frontend & backend)
- ✅ RESTful API with TypeORM
- ✅ Full Docker integration
- ✅ Development hot-reload
- ✅ HTTP interceptors for token management

## 📁 Project Structure

```
musApp/
├── backend/                 # NestJS backend application
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   │   ├── dto/        # Data transfer objects
│   │   │   ├── guards/     # JWT auth guards
│   │   │   ├── strategies/ # Passport JWT strategies
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   ├── mail/           # Email service with Nodemailer
│   │   ├── users/          # Users module with entity, service, controller
│   │   ├── app.module.ts   # Main module with TypeORM config
│   │   └── main.ts
│   ├── Dockerfile          # Multi-stage Docker build
│   ├── .dockerignore
│   ├── .env                # Environment variables (JWT secrets, DB config)
│   └── package.json
├── frontend/               # Angular frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── register/        # Registration form component
│   │   │   │   ├── verify-email/    # Email verification component
│   │   │   │   ├── login/           # Login with JWT tokens
│   │   │   │   └── dashboard/       # Protected dashboard (demo)
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts    # Route protection guard
│   │   │   ├── interceptors/
│   │   │   │   └── auth.interceptor.ts  # Auto token management
│   │   │   ├── services/
│   │   │   │   └── auth.ts          # Authentication service
│   │   │   └── environments/
│   ├── Dockerfile         # Multi-stage Docker build
│   ├── nginx.conf         # Production nginx configuration
│   ├── .dockerignore
│   └── package.json
├── docker-compose.yml      # Development environment
├── docker-compose.prod.yml # Production environment
├── README.md
└── JWT_IMPLEMENTATION.md   # Detailed JWT documentation
```

## 🚀 Getting Started

### Prerequisites

- Docker (v24.0 or higher)
- Docker Compose (v2.0 or higher)
- Node.js 20+ (for local development without Docker)
- npm (v10+)

### Quick Start with Docker

1. **Clone and navigate to the project**:

   ```bash
   cd musApp
   ```

2. **Start the development environment**:

   ```bash
   docker-compose up --build
   ```

3. **Access the applications**:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:3000
   - PostgreSQL: localhost:5432 (credentials in docker-compose.yml)

4. **Test the authentication flow**:
   - Navigate to http://localhost:4200/register
   - Create a new account
   - Check backend logs for email verification link
   - Verify email via the link
   - Login at http://localhost:4200/login
   - Access protected dashboard with JWT tokens

### JWT Authentication Flow

The application uses JWT tokens for authentication:

1. **Register** → User creates account
2. **Verify Email** → Click link from email (check backend logs in dev)
3. **Login** → Receive access token (15min) + refresh token (7d)
4. **Access Protected Routes** → Tokens automatically attached to requests
5. **Auto-Refresh** → New tokens obtained when access token expires
6. **Logout** → Tokens cleared and invalidated

See [JWT_IMPLEMENTATION.md](JWT_IMPLEMENTATION.md) for detailed documentation.

### Local Development (Without Docker)

#### Backend

```bash
cd backend
npm install
npm run start:dev
```

The backend will run on http://localhost:3000

#### Frontend

```bash
cd frontend
npm install
npm start
```

The frontend will run on http://localhost:4200

## 🐳 Docker Commands

### Development

```bash
# Start services
docker-compose up

# Start services in background
docker-compose up -d

# Rebuild and start
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Production

```bash
# Build and start production environment
docker-compose -f docker-compose.prod.yml up --build

# Run in detached mode
docker-compose -f docker-compose.prod.yml up -d

# Stop production services
docker-compose -f docker-compose.prod.yml down
```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory (see `.env.example`):

```env
PORT=3000
FRONTEND_URL=http://localhost:4200
NODE_ENV=development
```

### CORS Configuration

The backend is pre-configured to accept requests from the Angular frontend. CORS settings are in [backend/src/main.ts](backend/src/main.ts).

### Database Configuration

The application uses PostgreSQL with TypeORM. Configuration is in [backend/src/app.module.ts](backend/src/app.module.ts).

**Environment Variables** (backend/.env):

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=musapp
DB_PASSWORD=musapp123
DB_NAME=musapp_db
DB_SYNCHRONIZE=true  # Auto-sync schema (development only)
```

**Important**: Set `DB_SYNCHRONIZE=false` in production and use migrations instead.

## 📧 Email Configuration

The application uses Nodemailer for sending verification emails.

### Development Mode

In development, the app automatically uses Ethereal Email (fake SMTP):

- No configuration needed
- Check backend console logs for email preview URLs
- Example: `Preview URL: https://ethereal.email/message/xxx`

### Production Mode

For production, configure real SMTP credentials in backend/.env:

```env
# Email Configuration (Production)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@musapp.com
```

## 🔐 Registration & Authentication Flow

### 1. User Registration

**Frontend** (`/register`):

- User fills registration form with email, name, and password
- Password validation: minimum 8 characters, uppercase, lowercase, number, special character
- Form validation prevents submission with invalid data

**Backend** (`POST /auth/register`):

- Validates input data
- Checks if email already exists
- Hashes password with bcrypt (10 rounds)
- Generates unique verification token (UUID)
- Saves user to database (unverified)
- Sends verification email

### 2. Email Verification

**Email**:

- User receives email with verification link
- Link format: `{FRONTEND_URL}/verify-email?token={token}`

**Frontend** (`/verify-email`):

- Extracts token from URL
- Calls verification endpoint
- Shows success/error message
- Redirects to login on success

**Backend** (`GET /auth/verify-email`):

- Validates token
- Marks user as verified
- Removes verification token
- Returns success message

### 3. Login

**Backend** (`POST /auth/login`):

- Validates credentials
- Checks if email is verified
- Compares password hash
- Returns user data on success

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%\*?&)

### API Endpoints

#### Health Check Endpoints

The backend provides comprehensive health check endpoints for monitoring:

```bash
# General health status (includes database, memory, uptime)
GET http://localhost:3000/health

# Readiness check (is service ready to accept traffic?)
GET http://localhost:3000/health/ready

# Liveness check (is service alive?)
GET http://localhost:3000/health/live
```

**Health Response Example:**

```json
{
  "status": "healthy",
  "timestamp": "2026-01-29T12:00:00.000Z",
  "uptime": "3600s",
  "environment": "development",
  "database": {
    "connected": true,
    "type": "postgresql"
  },
  "memory": {
    "rss": "150MB",
    "heapUsed": "80MB",
    "heapTotal": "120MB"
  }
}
```

These endpoints are used by:

- Docker health checks (configured in docker-compose.yml)
- Load balancers for traffic routing
- Monitoring systems (Prometheus, etc.)
- Kubernetes liveness/readiness probes

#### Authentication Endpoints

```bash
# Register a new user
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "SecurePass123!"
}

# Verify email
GET http://localhost:3000/auth/verify-email?token={verification_token}

# Resend verification email
POST http://localhost:3000/auth/resend-verification
Content-Type: application/json

{
  "email": "user@example.com"
}

# Login
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

# Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "isVerified": true
  }
}

# Refresh access token
POST http://localhost:3000/auth/refresh
Authorization: Bearer {refresh_token}

# Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

# Get current user (protected)
GET http://localhost:3000/auth/me
Authorization: Bearer {access_token}

# Response:
{
  "userId": "uuid",
  "email": "user@example.com"
}

# Logout
POST http://localhost:3000/auth/logout
Authorization: Bearer {access_token}
```

**Token Information:**

- **Access Token**: Valid for 15 minutes, used for authenticated requests
- **Refresh Token**: Valid for 7 days, used to get new access tokens
- **Storage**: Tokens are stored in localStorage (consider httpOnly cookies for production)
- **Auto-refresh**: HTTP interceptor automatically refreshes expired tokens

#### Infos API (User Content Management)

Protected endpoints for managing user-specific information items:

```bash
# Create a new info (protected)
POST http://localhost:3000/infos
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "My Important Note",
  "content": "This is the content of my note"
}

# Response:
{
  "id": "uuid",
  "title": "My Important Note",
  "content": "This is the content of my note",
  "userId": "uuid",
  "createdAt": "2026-01-29T19:31:04.255Z",
  "updatedAt": "2026-01-29T19:31:04.255Z"
}

# Get all user's infos (protected)
GET http://localhost:3000/infos
Authorization: Bearer {access_token}

# Get specific info (protected)
GET http://localhost:3000/infos/:id
Authorization: Bearer {access_token}

# Update info (protected)
PATCH http://localhost:3000/infos/:id
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}

# Delete info (protected)
DELETE http://localhost:3000/infos/:id
Authorization: Bearer {access_token}
```

**Features:**

- User-specific: Each user can only access their own infos
- Validation: Title max 200 chars, content max 5000 chars
- Timestamps: Automatic createdAt and updatedAt tracking
- Cascading delete: Infos are deleted when user is deleted

#### Users API (CRUD operations)

The backend includes a sample Users API to demonstrate database integration:

```bash
# Create a user
POST http://localhost:3000/users
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}

# Get all users
GET http://localhost:3000/users

# Get user by ID
GET http://localhost:3000/users/:id

# Update user
PATCH http://localhost:3000/users/:id
Content-Type: application/json

{
  "name": "Jane Doe",
  "isActive": false
}

# Delete user
DELETE http://localhost:3000/users/:id
```

## 📦 Building for Production

### Using Docker (Recommended)

```bash
docker-compose -f docker-compose.prod.yml up --build
```

The production build includes:

- Optimized multi-stage builds
- Minimal image sizes (Alpine Linux)
- Non-root users for security
- Nginx for serving Angular static files
- Production-ready configurations

### Manual Build

#### Backend

```bash
cd backend
npm run build
npm run start:prod
```

#### Frontend

```bash
cd frontend
npm run build
```

The build artifacts will be in `frontend/dist/frontend/browser/`.

## 🛠️ Development Features

### Hot Reload

Both frontend and backend support hot reload in development mode:

- **Angular**: Automatic browser refresh on file changes
- **NestJS**: Automatic server restart on file changes

### Volume Mapping

Docker Compose maps your source code into containers, so changes reflect immediately:

- `./backend` → `/app` (backend container)
- `./frontend` → `/app` (frontend container)
- `node_modules` are excluded to prevent conflicts

## 📊 Key Features & Best Practices

### Docker Best Practices Implemented

1. **Multi-stage builds**: Separate stages for development, build, and production
2. **Layer caching**: Optimized COPY order for faster rebuilds
3. **Security**: Non-root users in production containers
4. **Minimal images**: Alpine-based images for smaller size
5. **.dockerignore**: Excludes unnecessary files from context
6. **Health checks**: Implemented for PostgreSQL and backend services with liveness/readiness probes

### Frontend Best Practices

- Nginx for production serving
- Gzip compression enabled
- Static asset caching
- Security headers configured
- SPA routing support

### Backend Best Practices

- CORS configured for frontend
- Environment-based configuration
- TypeScript for type safety
- Clean architecture with modules
- TypeORM for database operations
- DTO validation with class-validator
- RESTful API design

## 🗄️ Database Management

### Accessing PostgreSQL

**Using Docker**:

```bash
# Access PostgreSQL CLI in container
docker exec -it musapp-postgres psql -U musapp -d musapp_db

# View logs
docker logs musapp-postgres
```

**Using pgAdmin or other tools**:

- Host: localhost
- Port: 5432
- Database: musapp_db
- Username: musapp
- Password: musapp123

### Database Migrations

For production, use TypeORM migrations instead of auto-sync:

```bash
cd backend

# Generate migration from entity changes
npm run typeorm migration:generate -- -n MigrationName

# Run migrations
npm run typeorm migration:run

# Revert migration
npm run typeorm migration:revert
```

Add to backend/package.json:

```json
"typeorm": "typeorm-ts-node-commonjs"
```

### Backup and Restore

```bash
# Backup
docker exec musapp-postgres pg_dump -U musapp musapp_db > backup.sql

# Restore
docker exec -i musapp-postgres psql -U musapp musapp_db < backup.sql
```

## 🧪 Testing

All tests are configured and passing! ✅

### Backend

```bash
cd backend
npm run test          # Unit tests (4 tests passing)
npm run test:e2e      # E2E tests (4 tests passing)
npm run test:cov      # Coverage report
npm run test:watch    # Watch mode
```

**Backend Tests Include:**

- AppController unit tests with mocked database
- Health check endpoints (general, liveness, readiness)
- E2E tests with real database connection
- Authentication and user management flows

### Frontend

```bash
cd frontend
npm run test          # Unit tests with Vitest (2 tests passing)
```

**Frontend Tests Include:**

- App component creation and rendering
- Router outlet verification
- Component integration tests

### Test Configuration

**Backend:**

- Jest with ts-jest for TypeScript support
- Mocked TypeORM connection for unit tests
- Real PostgreSQL database for E2E tests
- ES module support for uuid and other modern packages

**Frontend:**

- Vitest as the test runner (Angular 21 default)
- Component testing with TestBed
- Router testing with provideRouter

## 📝 Available Scripts

### Backend

- `npm run start`: Start server
- `npm run start:dev`: Start with hot reload
- `npm run start:prod`: Start production server
- `npm run build`: Build the application
- `npm run test`: Run tests

### Frontend

- `npm start`: Start dev server
- `npm run build`: Production build
- `npm run test`: Run tests
- `npm run watch`: Build in watch mode

## 🔍 Troubleshooting

### Port Already in Use

If ports 3000 or 4200 are in use:

```bash
# Check what's using the port
lsof -ti:3000
lsof -ti:4200

# Kill the process
kill -9 <PID>
```

Or modify ports in `docker-compose.yml`:

```yaml
ports:
  - "3001:3000" # Map to different host port
```

### Docker Build Issues

Clear Docker cache and rebuild:

```bash
docker-compose down
docker system prune -a
docker-compose up --build
```

### Node Modules Issues

If you encounter module issues after switching between Docker and local:

```bash
# Backend
cd backend && rm -rf node_modules dist && npm install

# Frontend
cd frontend && rm -rf node_modules dist .angular && npm install
```

### Database Connection Issues

**PostgreSQL not starting**:

```bash
# Check PostgreSQL logs
docker logs musapp-postgres

# Restart PostgreSQL service
docker-compose restart postgres

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up --build
```

**Connection refused errors**:

- Wait for PostgreSQL health check to pass (check `docker-compose logs postgres`)
- Verify environment variables in .env file
- Ensure `DB_HOST=postgres` in Docker, `DB_HOST=localhost` for local development

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙋 Support

For issues and questions:

- Check existing issues on GitHub
- Create a new issue with detailed description
- Include error logs and environment details

---

Built with ❤️ using Angular, NestJS, and Docker
