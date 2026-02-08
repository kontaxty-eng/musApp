# User Profile Management Features

## Overview

Added comprehensive user profile management capabilities allowing users to edit their profile information and delete their accounts.

## Features Implemented

### 1. Edit Profile

- **Location**: Dashboard user info card
- **Functionality**:
  - Edit name
  - Change email address
  - Update password (optional)
  - Real-time form validation
  - Success/error notifications

### 2. Delete Account

- **Location**: Dashboard user info card
- **Functionality**:
  - Confirmation modal with warning
  - Permanent account deletion
  - Automatic logout after deletion
  - Success/error notifications

## Backend Implementation

### New Endpoints

#### POST `/auth/update-profile`

- **Authentication**: Required (JWT)
- **Request Body**:
  ```json
  {
    "name": "string (optional)",
    "email": "string (optional)",
    "password": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Profile updated successfully",
    "user": {
      "id": "string",
      "email": "string",
      "name": "string",
      "isVerified": boolean
    }
  }
  ```

#### POST `/auth/delete-account`

- **Authentication**: Required (JWT)
- **Request Body**: Empty
- **Response**:
  ```json
  {
    "message": "Account deleted successfully"
  }
  ```

### Modified Files (Backend)

- `backend/src/auth/auth.controller.ts` - Added endpoints
- `backend/src/auth/auth.service.ts` - Added business logic
- `backend/src/users/users.service.ts` - Update and delete methods

## Frontend Implementation

### Components Updated

#### Dashboard Component

**New Properties**:

- `showProfileEdit: boolean` - Controls profile edit modal visibility
- `profileForm: FormGroup` - Form for editing profile
- `profileSubmitting: boolean` - Loading state for profile updates
- `showDeleteConfirm: boolean` - Controls delete confirmation modal
- `deleteSubmitting: boolean` - Loading state for account deletion

**New Methods**:

- `openProfileEdit()` - Opens profile edit modal
- `closeProfileEdit()` - Closes profile edit modal
- `submitProfileUpdate()` - Submits profile changes
- `openDeleteConfirm()` - Opens delete confirmation modal
- `closeDeleteConfirm()` - Closes delete confirmation modal
- `confirmDeleteAccount()` - Confirms and executes account deletion

### Auth Service Updates

**New Interfaces**:

```typescript
interface UpdateProfileResponse {
  message: string;
  user: {
    id: string;
    email: string;
    name: string;
    isVerified: boolean;
  };
}
```

**New Methods**:

- `updateProfile(data)` - Updates user profile
- `deleteAccount()` - Deletes user account

### Modified Files (Frontend)

- `frontend/src/app/components/dashboard/dashboard.ts` - Component logic
- `frontend/src/app/components/dashboard/dashboard.html` - UI templates
- `frontend/src/app/components/dashboard/dashboard.scss` - Styling
- `frontend/src/app/services/auth.ts` - API integration
- `frontend/src/app/components/register/register.ts` - Updated to non-deprecated FormBuilder API

## Translations

All features are fully translated in three languages:

### English (en.json)

- `DASHBOARD.USER_INFO.EDIT_PROFILE`: "Edit Profile"
- `DASHBOARD.USER_INFO.DELETE_ACCOUNT`: "Delete Account"
- Complete `DASHBOARD.PROFILE_EDIT` section
- Complete `DASHBOARD.DELETE_ACCOUNT` section

### Polish (pl.json)

- `DASHBOARD.USER_INFO.EDIT_PROFILE`: "Edytuj profil"
- `DASHBOARD.USER_INFO.DELETE_ACCOUNT`: "Usuń konto"
- Complete Polish translations

### German (de.json)

- `DASHBOARD.USER_INFO.EDIT_PROFILE`: "Profil bearbeiten"
- `DASHBOARD.USER_INFO.DELETE_ACCOUNT`: "Konto löschen"
- Complete German translations

## UI/UX Features

### Profile Edit Modal

- Clean modal overlay with backdrop
- Form validation with real-time error messages
- Optional password field (leave empty to keep current)
- Cancel and Save buttons
- Loading state during submission
- Success/error alerts

### Delete Account Confirmation

- Warning modal with emphasis on permanence
- Clear warning messages
- Cancel and Confirm buttons
- Loading state during deletion
- Automatic redirect to login after deletion

### Styling

- Modern modal design with animations
- Responsive layout
- Color-coded action buttons:
  - Edit Profile: Blue (#667eea)
  - Delete Account: Red (#dc3545)
- Smooth transitions and hover effects
- Mobile-friendly design

## Security Considerations

1. **Authentication**: Both endpoints require valid JWT tokens
2. **Authorization**: Users can only edit/delete their own accounts
3. **Password Hashing**: Passwords are hashed before storage
4. **Data Validation**: Server-side validation for all inputs
5. **Confirmation**: Delete action requires explicit confirmation

## Form Validation

### Profile Edit Form

- **Name**:
  - Required
  - Minimum 2 characters
- **Email**:
  - Required
  - Valid email format
- **Password**:
  - Optional (can be left empty)
  - Minimum 8 characters if provided

## Testing

- ✅ All 30 tests passing
- ✅ Build successful (362.73 kB)
- ✅ No TypeScript errors
- ✅ Translation files validated

## Known Warnings

- Dashboard SCSS exceeded budget by 3.91 kB (now 7.91 kB total)
  - Due to new modal styles
  - Not critical for functionality
  - Can be optimized if needed

## Usage Example

### Editing Profile

1. Navigate to Dashboard
2. Click "Edit Profile" button in user info card
3. Update name, email, or password
4. Click "Save Changes"
5. Profile updates instantly with confirmation

### Deleting Account

1. Navigate to Dashboard
2. Click "Delete Account" button in user info card
3. Read warning message
4. Click "Yes, Delete My Account" to confirm
5. Account deleted and redirected to login

## Future Enhancements

- Email verification for email changes
- Password confirmation before critical actions
- Account recovery period (soft delete)
- Profile picture upload
- More detailed user preferences
