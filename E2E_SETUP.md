# E2E Testing Setup Guide

Quick reference for setting up and running e2e tests.

## 1. Create Test Users

First, seed the database with test users:

```bash
# From backend directory
cd backend
npm run seed

# OR from Docker
docker-compose exec backend npm run seed
```

This creates:

- ✅ `test@example.com` / `password123` (verified)
- ❌ `unverified@example.com` / `password123` (unverified)

## 2. Start Backend

Make sure the backend is running on port 3000:

```bash
# Using Docker Compose (recommended)
docker-compose up

# OR manually
cd backend
npm run start:dev
```

## 3. Run E2E Tests

Frontend tests will auto-start the Angular dev server:

```bash
cd frontend

# Run all e2e tests (headless)
npm run e2e

# Interactive UI mode
npm run e2e:ui

# Watch browser while testing
npm run e2e:headed

# Run specific test file
npx playwright test e2e/auth.spec.ts

# Debug mode
npx playwright test --debug
```

## Quick Commands

```bash
# Full setup from project root
cd backend && npm run seed && cd ..
docker-compose up -d
cd frontend && npm run e2e
```

## Test Users Reference

| Email                  | Password    | Verified | Use Case                |
| ---------------------- | ----------- | -------- | ----------------------- |
| test@example.com       | password123 | ✅ Yes   | Authenticated flows     |
| unverified@example.com | password123 | ❌ No    | Email verification flow |

## Troubleshooting

**"Cannot connect to backend"**

- Ensure backend is running on http://localhost:3000
- Check `docker-compose ps` or backend logs

**"Login failed"**

- Run seed script: `cd backend && npm run seed`
- Verify users exist in database

**"Tests fail randomly"**

- Increase timeouts in playwright.config.ts
- Run with `npm run e2e:headed` to see what's happening
- Check network tab for API errors

## Test Coverage

- ✅ Authentication (6 tests)
- ✅ Info CRUD (5 tests)
- ✅ Language management (5 tests)
- ✅ Profile updates (7 tests)
- ✅ Translations (4 tests)

**Total: 30+ e2e tests**
