# Railway Service Manager - Backend Documentation

## Overview

This application now uses **Supabase** as the backend, providing:
- Real authentication with Supabase Auth
- Persistent database storage using the KV store
- Secure API endpoints
- Multi-user collaboration
- Role-based access control

## Architecture

```
Frontend (React) → Supabase Edge Functions (Hono Server) → Supabase Database (KV Store)
                ↓
         Supabase Auth
```

## Getting Started

### First Time Setup

Since this is a new database, you'll need to create user accounts. You have two options:

**Option 1: Use the Sign Up Form**
1. Click the "Sign Up" tab on the login page
2. Create accounts with different roles (admin, technician, employee)
3. Sign in with your new account

**Option 2: Seed Demo Data (Developer)**
You can use the seed function to create demo accounts programmatically (see `/lib/seed-data.ts`).

### Demo Accounts Structure

For testing, create accounts with these roles:
- **Admin**: Full access to all features, can manage users
- **Technician**: Can view all service requests, accept and work on them
- **Employee**: Can create and manage their own service requests

## Backend Endpoints

All endpoints are prefixed with `/make-server-092f7182`

### Authentication
- `POST /auth/signup` - Create new user account

### Service Requests
- `GET /services` - Get service requests (filtered by role)
- `POST /services` - Create new service request
- `PUT /services/:id` - Update service request
- `DELETE /services/:id` - Delete service request

### Users
- `GET /users` - List all users (admin only)
- `PUT /profile` - Update user profile

## Data Storage

Service requests are stored in the Supabase KV store with keys like:
- `service:{id}` - Individual service request data

All user authentication and profile data is managed by Supabase Auth.

## Security Features

- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Email auto-confirmation (no SMTP required for prototyping)
- ✅ Secure password hashing by Supabase
- ✅ Protected API endpoints

## Features

✅ Real-time authentication state management
✅ Persistent data across devices
✅ Multi-user collaboration
✅ Role-based views and permissions
✅ Full CRUD operations on service requests
✅ Profile management with backend sync
✅ Dark mode (client-side preference)

## Development Notes

- The app automatically checks for an active session on load
- All API calls include proper error handling and logging
- Toast notifications provide user feedback for all operations
- Loading states are shown during data fetching
