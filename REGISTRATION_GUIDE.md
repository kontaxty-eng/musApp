# Registration & Email Verification - Quick Reference

## 🚀 Quick Start

1. **Start the application**:

   ```bash
   docker-compose up --build
   ```

2. **Open browser**: http://localhost:4200

3. **Register a new user**:
   - Fill in: Name, Email, Password
   - Password must have: 8+ chars, uppercase, lowercase, number, special character

4. **Check email** (Development):
   - Look in backend console logs for: `Preview URL: https://ethereal.email/message/xxx`
   - Click the link to see the verification email
   - Click "Verify Email Address" button in the email

5. **Verify email**:
   - Click verification link (or copy to browser)
   - You'll be redirected to verification page
   - Success! You can now login

## 📋 API Endpoints

### Registration

```bash
POST http://localhost:3000/auth/register
{
  "email": "test@example.com",
  "name": "Test User",
  "password": "SecurePass123!"
}
```

### Verify Email

```bash
GET http://localhost:3000/auth/verify-email?token=YOUR_TOKEN
```

### Login

```bash
POST http://localhost:3000/auth/login
{
  "email": "test@example.com",
  "password": "SecurePass123!"
}
```

### Resend Verification

```bash
POST http://localhost:3000/auth/resend-verification
{
  "email": "test@example.com"
}
```

## 🔍 Testing Tips

### Manual Testing with cURL

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "SecurePass123!"
  }'

# Check backend logs for email preview URL
# Copy token from URL

# Verify
curl "http://localhost:3000/auth/verify-email?token=YOUR_TOKEN"

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### Database Check

```bash
# Connect to PostgreSQL
docker exec -it musapp-postgres psql -U musapp -d musapp_db

# Check users
SELECT id, email, name, "isVerified", "createdAt" FROM users;

# Exit
\q
```

## 🛠️ Development

### Check Email in Development

1. Backend uses Ethereal Email (fake SMTP)
2. No configuration needed
3. After registration, check backend console:
   ```
   Preview URL: https://ethereal.email/message/xxxxxxxxxx
   ```
4. Open URL in browser to see the email

### Frontend Routes

- `/register` - Registration form
- `/verify-email?token=XXX` - Email verification page
- `/` - Redirects to registration

### Backend Modules

- `AuthModule` - Registration, verification, login
- `MailModule` - Email sending with Nodemailer
- `UsersModule` - User CRUD operations

## ✅ Validation Rules

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%\*?&)

### Email

- Valid email format
- Unique (no duplicates)

### Name

- Minimum 2 characters
- Required

## 🐛 Common Issues

### "Email already registered"

- Email is already in database
- Use a different email or check existing users in database

### "Please verify your email before logging in"

- User registered but hasn't clicked verification link
- Check backend logs for email preview URL
- Or use resend-verification endpoint

### "Invalid or expired verification token"

- Token doesn't exist in database
- User might be already verified
- Generate new token with resend-verification

### Email not sending in production

- Check MAIL\_\* environment variables
- Verify SMTP credentials
- Check firewall/network settings
- Review backend logs for errors

## 📝 Environment Variables

### Required for Production Email

```env
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@musapp.com
FRONTEND_URL=https://yourdomain.com
```

### Gmail Setup

1. Enable 2-Factor Authentication
2. Generate App Password
3. Use App Password in MAIL_PASSWORD

## 🎯 Next Steps

After successful registration implementation:

- [ ] Add JWT authentication
- [ ] Implement protected routes
- [ ] Add password reset functionality
- [ ] Create user profile page
- [ ] Add session management
- [ ] Implement refresh tokens
