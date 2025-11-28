# Authentication API Documentation

## Overview

The FieldX authentication system uses JWT (JSON Web Tokens) for secure user authentication with **Role-Based Access Control (RBAC)**. It provides access tokens (1 day expiry) and refresh tokens (7 days expiry) for maintaining user sessions.

### RBAC Roles

The system supports three hierarchical roles:

1. **Super Admin** (`superadmin`)
   - Full system access
   - Can manage all admins and users
   - Can register new users and admins

2. **Admin** (`admin`)
   - Limited to assigned users only
   - Can create users (auto-assigned to them)
   - Cannot create other admins

3. **User** (`user`)
   - Own data only
   - Cannot self-register
   - Must be created by admin/superadmin

---

## Base URL

```
http://72.61.227.176:5000/api/auth
```

---

## Endpoints

### 1. Login

**POST** `/api/auth/login`

Authenticate user with email and password.

#### Request

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "employeeId": "EMP001",
      "role": "user",
      "isActive": true,
      "advanceBalance": 5000,
      "lastLogin": "2025-11-16T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**

**400 Bad Request** - Missing credentials:
```json
{
  "success": false,
  "message": "Email and password are required"
}
```

**401 Unauthorized** - Invalid credentials:
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**403 Forbidden** - Inactive account:
```json
{
  "success": false,
  "message": "Account is inactive. Please contact administrator."
}
```

**429 Too Many Requests** - Rate limit exceeded:
```json
{
  "success": false,
  "message": "Too many login attempts. Please try again after 15 minutes."
}
```

#### Rate Limiting
- **5 requests per 15 minutes** per IP address
- Applies to both successful and failed login attempts

---

### 2. Refresh Token

**POST** `/api/auth/refresh`

Get a new access token using a valid refresh token.

#### Request

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**

**400 Bad Request** - Missing token:
```json
{
  "success": false,
  "message": "Refresh token is required"
}
```

**401 Unauthorized** - Invalid or expired token:
```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

**403 Forbidden** - Inactive account:
```json
{
  "success": false,
  "message": "Account is inactive"
}
```

#### Rate Limiting
- **10 requests per 15 minutes** per IP address

---

### 3. Logout

**POST** `/api/auth/logout`

Logout user (creates audit log entry).

#### Request

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <access_token>
```

**Body:**
```json
{}
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Error Responses:**

**401 Unauthorized** - Missing or invalid token:
```json
{
  "success": false,
  "message": "No authorization header provided"
}
```

---

### 4. Register User

**POST** `/api/auth/register`

Register a new user account. **Restricted to Super Admin only.**

**Access Level:** Super Admin only

#### Request

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <superadmin_access_token>
```

**Body:**
```json
{
  "email": "newuser@example.com",
  "name": "Jane Smith",
  "password": "SecurePass@123",
  "employeeId": "EMP002",
  "role": "user",
  "assignedTo": "507f1f77bcf86cd799439011"
}
```

**Field Descriptions:**
- `email` (required): User's email address
- `name` (required): User's full name
- `password` (required): Strong password (min 8 chars, uppercase, lowercase, number, special char)
- `employeeId` (optional): Employee ID
- `role` (optional): User role - `superadmin`, `admin`, or `user` (default: `user`)
- `assignedTo` (optional): Admin ID to assign user to (for users only)

#### Response

**Success (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439012",
      "email": "newuser@example.com",
      "name": "Jane Smith",
      "employeeId": "EMP002",
      "role": "user",
      "assignedTo": "507f1f77bcf86cd799439011",
      "isActive": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**

**401 Unauthorized** - Not authenticated:
```json
{
  "success": false,
  "message": "Authentication required"
}
```

**403 Forbidden** - Not a super admin:
```json
{
  "success": false,
  "message": "Super Admin access required. This action is restricted to super administrators only."
}
```

**400 Bad Request** - Validation error:
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "Email is required",
    "Password must be at least 8 characters"
  ]
}
```

**409 Conflict** - Email already exists:
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

**Note:** Regular users cannot self-register. All user accounts must be created by a Super Admin through this endpoint or by admins through the employee management endpoint.

---

### 5. Get Current User

**GET** `/api/auth/me`

Get current authenticated user's profile.

#### Request

**Headers:**
```
Authorization: Bearer <access_token>
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "employeeId": "EMP001",
      "role": "user",
      "isActive": true,
      "advanceBalance": 5000,
      "bankDetails": {
        "accountNumber": "1234567890",
        "ifscCode": "HDFC0001234",
        "bankName": "HDFC Bank",
        "accountHolderName": "John Doe"
      },
      "upiId": "john@paytm",
      "lastLogin": "2025-11-16T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**

**401 Unauthorized** - Missing or invalid token
**404 Not Found** - User not found

---

## Token Details

### Access Token
- **Expiry:** 1 day
- **Purpose:** Authenticate API requests
- **Contains:** User ID, email, role
- **Secret:** `JWT_SECRET` environment variable

### Refresh Token
- **Expiry:** 7 days
- **Purpose:** Generate new access tokens
- **Contains:** User ID, email
- **Secret:** `JWT_REFRESH_SECRET` environment variable

---

## Usage Examples

### JavaScript (Fetch API)

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('http://72.61.227.176:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  
  if (data.success) {
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
  }
  
  return data;
};

// Make authenticated request
const getProfile = async () => {
  const token = localStorage.getItem('accessToken');
  const response = await fetch('http://72.61.227.176:5000/api/auth/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};

// Refresh token
const refreshToken = async () => {
  const token = localStorage.getItem('refreshToken');
  const response = await fetch('http://72.61.227.176:5000/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: token })
  });
  const data = await response.json();
  
  if (data.success) {
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
  }
  
  return data;
};
```

### cURL

```bash
# Login
curl -X POST http://72.61.227.176:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get current user
curl -X GET http://72.61.227.176:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Refresh token
curl -X POST http://72.61.227.176:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"YOUR_REFRESH_TOKEN"}'

# Logout
curl -X POST http://72.61.227.176:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Security Features

1. **Password Hashing:** Bcrypt with 10 salt rounds
2. **Rate Limiting:** Prevents brute force attacks
3. **Token Expiry:** Short-lived access tokens, longer refresh tokens
4. **Audit Logging:** All login attempts logged
5. **Account Status:** Inactive accounts cannot login
6. **Secure Headers:** Helmet.js for security headers
7. **CORS Protection:** Configurable CORS policy
8. **RBAC (Role-Based Access Control):** Three-tier role hierarchy
9. **Registration Restriction:** Only Super Admin can register new users
10. **Auto-Assignment:** Users created by admins are automatically assigned to them

---

## Error Handling

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication failed)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

