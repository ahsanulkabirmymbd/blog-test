# Admin Authentication System

## Overview
All routes under `/admin/*` are now protected and require user authentication using the `users` table in the database.

## Authentication Flow

1. **Unauthenticated Access**: Users trying to access admin routes are redirected to `/login`
2. **Login**: Users authenticate with username/email and password
3. **Session**: Successful login creates a session storing user information
4. **Access**: Authenticated users can access all admin routes
5. **Logout**: Session is destroyed and user is redirected to home

## Protected Routes

All routes under `/admin` require authentication:
- `/admin/dashboard` - Admin dashboard
- `/admin/articles` - Article management
- `/admin/article-add` - Add new articles
- `/admin/article-edit` - Edit existing articles

## Sample Users

The database includes these sample users (password: `password123`):

| Username | Email          | Role  |
|----------|----------------|-------|
| admin    | admin@blog.com | Admin |
| editor   | editor@blog.com| Editor|
| author   | author@blog.com| Author|

## Session Configuration

Sessions are configured with:
- **Secret**: Configurable via `SESSION_SECRET` environment variable
- **Max Age**: 24 hours
- **Security**: HTTP-only cookies (set `secure: true` in production with HTTPS)

## Usage

### Login Process
1. Visit any admin route (e.g., `/admin/dashboard`)
2. Get redirected to `/login` with return URL
3. Enter username/email and password
4. Get redirected back to the original URL after successful login

### Logout
- Visit `/logout` to destroy session and redirect to home

## Environment Variables

Add to your `.env` file:
```
SESSION_SECRET=your-very-secure-session-secret-here
```

## Security Features

- **Password Hashing**: Uses bcrypt for secure password storage
- **Session Management**: Secure session handling with express-session
- **SQL Injection Protection**: Parameterized queries
- **Authentication Middleware**: Centralized auth checking
- **Automatic Redirects**: Seamless login flow

## Database Setup

Run the updated `database_setup.sql` to create users table with sample data:

```sql
-- Users table is created with hashed passwords
-- Default password for all sample users: password123
```

## Testing

1. Start the application: `npm start`
2. Visit `/admin/dashboard`
3. Login with `admin` / `password123`
4. Access should be granted
5. Visit `/logout` to test logout functionality

## Production Considerations

- Change default passwords immediately
- Use strong, unique session secrets
- Enable HTTPS and set `secure: true` for session cookies
- Consider implementing password reset functionality
- Add rate limiting for login attempts
- Implement account lockout after failed attempts