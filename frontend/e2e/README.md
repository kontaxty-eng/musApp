# E2E Tests with Playwright

End-to-end tests for the musApp frontend using Playwright.

## Test Coverage

### Authentication (`auth.spec.ts`)

- Login page redirect
- Form validation errors
- Invalid email format
- Navigate to register
- User registration flow
- Unverified email error handling

### Info Management (`dashboard-info.spec.ts`)

- Display dashboard
- Open/close add info modal
- Create new info
- Edit existing info
- Delete info

### Language Management (`dashboard-languages.spec.ts`)

- Open language management modal
- Create new language
- Edit language
- Delete language
- Validate language code format

### Profile Management (`dashboard-profile.spec.ts`)

- Open profile edit modal
- Update profile name
- Change password
- Password validation
- Switch UI language
- Toggle dark mode
- Logout

### Translations (`dashboard-translations.spec.ts`)

- Open translations modal
- Add translation
- Edit translation
- Delete translation

## Running Tests

```bash
# Run all e2e tests (headless)
npm run e2e

# Run with UI mode (interactive)
npm run e2e:ui

# Run with browser visible
npm run e2e:headed

# Run specific test file
npx playwright test e2e/auth.spec.ts

# Run in debug mode
npx playwright test --debug
```

## Prerequisites

Before running e2e tests:

1. **Backend must be running** on `http://localhost:3000`
2. **Database must be available** with test data
3. **Frontend will auto-start** on `http://localhost:4200`

## Test Data Setup

For tests to work properly, you need:

1. A test user account:
   - Email: `test@example.com`
   - Password: `password123`
   - Status: Email verified

2. An unverified test account:
   - Email: `unverified@example.com`
   - Password: `password123`
   - Status: Email NOT verified

## Configuration

Configuration is in `playwright.config.ts`:

- Base URL: `http://localhost:4200`
- Browser: Chromium (Desktop Chrome)
- Screenshots: On failure only
- Trace: On first retry
- Auto-starts dev server if not running

## CI/CD Integration

In CI environment:

- Uses 1 worker (no parallelization)
- 2 retries for flaky tests
- HTML report generated
- No existing server reuse

## Debugging Failed Tests

```bash
# Show trace for last test run
npx playwright show-trace

# Run with visible browser
npm run e2e:headed

# Run with Playwright Inspector
npx playwright test --debug
```

## Reports

After running tests, open the HTML report:

```bash
npx playwright show-report
```

## Best Practices

1. **Independent tests**: Each test is self-contained
2. **Clean state**: Tests create their own data
3. **Selectors**: Use semantic selectors (text, role) over CSS classes
4. **Assertions**: Explicit waits with `toBeVisible({ timeout })`
5. **Dialogs**: Setup handlers before triggering actions
