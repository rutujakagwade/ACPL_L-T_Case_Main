# Authentication Quick Start Guide

## Setup

### 1. Environment Variables

Make sure your `.env` file has these variables:

```env
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_REFRESH_SECRET=your_refresh_secret_change_this_too
```

### 2. Start the Server

```bash
cd packages/server
npm install
npm run dev
```

---

## Testing the Authentication System

### Run Automated Tests

```bash
cd packages/server
node scripts/testAuth.js
```

This will:
- Create test users (user and admin)
- Test password hashing
- Test token generation
- Test token verification
- Validate all authentication flows

**Test Credentials Created:**
- User: `test@fieldx.com` / `Test@123456`
- Admin: `admin@fieldx.com` / `Admin@123456`

---

## API Usage Examples

### 1. Login

```bash
curl -X POST http://72.61.227.176:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@fieldx.com",
    "password": "Test@123456"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "email": "test@fieldx.com",
      "name": "Test User",
      "role": "user"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Get Current User

```bash
curl -X GET http://72.61.227.176:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Refresh Token

```bash
curl -X POST http://72.61.227.176:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

### 4. Logout

```bash
curl -X POST http://72.61.227.176:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Frontend Integration

### React/JavaScript Example

```javascript
// Login function
const login = async (email, password) => {
  try {
    const response = await fetch('http://72.61.227.176:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Store tokens
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      return { success: true, user: data.data.user };
    } else {
      return { success: false, message: data.message };
    }
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// Make authenticated request
const fetchProtectedData = async (endpoint) => {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`http://72.61.227.176:5000${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  // Handle token expiration
  if (response.status === 401) {
    // Try to refresh token
    const refreshed = await refreshToken();
    if (refreshed) {
      // Retry request with new token
      return fetchProtectedData(endpoint);
    } else {
      // Redirect to login
      window.location.href = '/login';
    }
  }
  
  return response.json();
};

// Refresh token function
const refreshToken = async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  
  try {
    const response = await fetch('http://72.61.227.176:5000/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      return true;
    }
    
    return false;
  } catch (error) {
    return false;
  }
};

// Logout function
const logout = async () => {
  const token = localStorage.getItem('accessToken');
  
  try {
    await fetch('http://72.61.227.176:5000/api/auth/logout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Clear local storage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    // Redirect to login
    window.location.href = '/login';
  }
};
```

---

## Protecting Routes

### Backend (Express)

```javascript
const { authMiddleware, adminOnly } = require('./middleware/auth');

// Protected route (any authenticated user)
router.get('/profile', authMiddleware, (req, res) => {
  // req.user is available here
  res.json({ user: req.user });
});

// Admin-only route
router.post('/employees', authMiddleware, adminOnly, (req, res) => {
  // Only admins can access this
  res.json({ message: 'Admin access granted' });
});
```

### Frontend (React Router)

```javascript
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem('accessToken');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/unauthorized" />;
  }
  
  return children;
};

// Usage
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />

<Route path="/admin" element={
  <ProtectedRoute adminOnly>
    <AdminPanel />
  </ProtectedRoute>
} />
```

---

## Security Best Practices

1. **Never store passwords in plain text** - Always use bcrypt
2. **Use HTTPS in production** - Tokens should never be sent over HTTP
3. **Store tokens securely** - Use httpOnly cookies or secure storage
4. **Implement token refresh** - Don't let users re-login frequently
5. **Rate limit login attempts** - Prevent brute force attacks
6. **Validate on every request** - Check user exists and is active
7. **Log all auth events** - Use audit logs for security monitoring
8. **Use strong secrets** - Generate random JWT secrets in production

---

## Troubleshooting

### "Invalid or expired token"
- Token has expired (access: 1 day, refresh: 7 days)
- Use refresh token to get new access token
- If refresh token expired, user must login again

### "User not found"
- User was deleted from database
- User must login again

### "Account is inactive"
- User account was deactivated by admin
- Contact administrator

### "Too many login attempts"
- Rate limit exceeded (5 attempts per 15 minutes)
- Wait 15 minutes and try again

### "Admin access required"
- User doesn't have admin role
- Only admins can access this endpoint

---

## Next Steps

- Implement employee management (STEP 4)
- Add journey tracking (STEP 5)
- Build expense management (STEP 6)
- Create approval workflows (STEP 7)

For complete API documentation, see `docs/API_AUTH.md`

