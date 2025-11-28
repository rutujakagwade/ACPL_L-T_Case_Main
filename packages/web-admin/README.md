# FieldX Web Admin

React-based admin panel for FieldX field agent expense tracking system.

## Features

- ✅ JWT-based authentication with React Context
- ✅ Protected routes with role-based access control
- ✅ Axios interceptors for automatic token management
- ✅ Responsive login page with form validation
- ✅ Loading states and error handling
- ✅ Automatic logout on 401 errors

## Tech Stack

- **React 18** - UI library
- **React Router 6** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool and dev server

## Project Structure

```
packages/web-admin/
├── src/
│   ├── components/
│   │   ├── PrivateRoute.jsx      # Route protection components
│   │   └── PrivateRoute.css
│   ├── context/
│   │   └── AuthContext.jsx       # Authentication context
│   ├── pages/
│   │   ├── Login.jsx             # Login page
│   │   └── Login.css
│   ├── services/
│   │   └── api.js                # Axios configuration and API methods
│   ├── App.jsx                   # Main app component with routing
│   ├── App.css
│   ├── main.jsx                  # Entry point
│   └── index.css
├── index.html
├── vite.config.js
├── package.json
└── .env.example
```

## Setup

### 1. Install Dependencies

```bash
cd packages/web-admin
npm install
```

### 2. Configure Environment

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` and set the API URL:

```
VITE_API_URL=http://72.61.227.176:5000/api
```

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Authentication Flow

### Login Process

1. User enters email and password on login page
2. Form validates input (email format, password length)
3. On submit, calls `login()` from AuthContext
4. AuthContext makes API request to `/auth/login`
5. On success:
   - Stores token and user in localStorage
   - Sets axios Authorization header
   - Updates context state
   - Redirects to dashboard
6. On error:
   - Displays error message
   - Clears any partial state

### Protected Routes

Routes are protected using wrapper components:

- **PrivateRoute** - Requires authentication
- **AdminRoute** - Requires admin role
- **PublicRoute** - Only accessible when NOT authenticated (e.g., login page)

Example:

```jsx
<Route
  path="/dashboard"
  element={
    <PrivateRoute>
      <Dashboard />
    </PrivateRoute>
  }
/>
```

### Automatic Logout

The axios response interceptor automatically:
- Detects 401 (Unauthorized) responses
- Clears localStorage and context
- Redirects to login page

## API Integration

### Using the API Service

```javascript
import { employeeAPI, expenseAPI, dashboardAPI } from './services/api';

// Get all employees
const employees = await employeeAPI.getAll({ page: 1, limit: 10 });

// Approve expense
await expenseAPI.approve(expenseId, { approvedAmount: 1000 });

// Get admin dashboard
const dashboard = await dashboardAPI.getAdminDashboard();
```

### Available API Methods

- **authAPI**: login, refresh, logout
- **employeeAPI**: getAll, getById, create, update, delete
- **expenseAPI**: getAll, getById, create, update, approve, reject, bulkApprove
- **advanceAPI**: getAll, getById, getUserHistory, create
- **dashboardAPI**: getAdminDashboard, getUserDashboard, getMonthlySummary
- **uploadAPI**: uploadImage

## Default Credentials

For testing, use these default credentials:

- **Admin**: admin@fieldx.com / admin123
- **User**: user@fieldx.com / user123

## Next Steps

Future pages to implement:

1. Dashboard page with statistics
2. Employee management (CRUD)
3. Expense approval interface
4. Advance payment management
5. Reports and analytics
6. User profile settings

## Troubleshooting

### CORS Errors

If you see CORS errors, ensure the backend server has CORS enabled for `http://localhost:3000`

### Token Expiration

Access tokens expire after 1 day. The app will automatically redirect to login when a 401 error is detected.

### Environment Variables Not Loading

Make sure your `.env` file is in the `packages/web-admin` directory and variables start with `VITE_`

## License

Part of the FieldX project.

