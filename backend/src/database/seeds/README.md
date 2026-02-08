# Database Seeds

Seed files for populating the database with test data.

## Test Users Seed

Creates two test users for e2e testing:

1. **Verified Test User**
   - Email: `test@example.com`
   - Password: `password123`
   - Status: Email verified ✅
   - Purpose: E2E tests for authenticated flows

2. **Unverified Test User**
   - Email: `unverified@example.com`
   - Password: `password123`
   - Status: Email NOT verified ❌
   - Purpose: E2E tests for email verification flow

## Running Seeds

### From Backend Directory

```bash
# Run all seeds
npm run seed

# Or specifically test users
npm run seed:test-users
```

### From Docker

```bash
# Execute seed inside backend container
docker-compose exec backend npm run seed
```

### From Project Root

```bash
cd backend && npm run seed
```

## What Happens

The seed script will:

1. Connect to the database
2. Check if test users already exist
3. Create users only if they don't exist (idempotent)
4. Hash passwords with bcrypt
5. Set appropriate verification status

## Output

```
🔌 Database connected

🌱 Seeding test users...
✅ Created verified test user: test@example.com
✅ Created unverified test user: unverified@example.com

✅ All seeds completed successfully!
```

Or if users already exist:

```
ℹ️  Verified test user already exists: test@example.com
ℹ️  Unverified test user already exists: unverified@example.com
```

## Important Notes

⚠️ **Do NOT run in production!** These are test accounts with known passwords.

✅ Safe to run multiple times (idempotent - won't create duplicates)

## Environment Variables

The seed script uses the same database configuration as the main app:

- `DB_HOST` (default: localhost)
- `DB_PORT` (default: 5432)
- `DB_USERNAME` (default: musapp)
- `DB_PASSWORD` (default: musapp123)
- `DB_NAME` (default: musapp_db)

## Adding More Seeds

To add more seed data:

1. Create a new file in `src/database/seeds/` (e.g., `languages.seed.ts`)
2. Export a function that accepts `DataSource`
3. Import and call it in `seed.ts`

Example:

```typescript
// my-data.seed.ts
export async function seedMyData(dataSource: DataSource) {
  const repository = dataSource.getRepository('my_entity');
  // ... seed logic
}

// seed.ts
import { seedMyData } from './my-data.seed';
await seedMyData(dataSource);
```
