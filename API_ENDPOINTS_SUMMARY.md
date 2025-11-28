# API Endpoints Summary

**Last Updated:** 2024-11-24
**Base URL:** `http://72.61.227.176:5000`
**API Version:** 2.0.0

---

## 📋 Complete API Endpoint List

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required | Rate Limit |
|--------|----------|-------------|---------------|------------|
| POST | `/api/auth/login` | Login with email/password | No | 5 req/15min |
| POST | `/api/auth/register` | Register new user | No | None |
| POST | `/api/auth/refresh` | Refresh access token | No | 10 req/15min |
| POST | `/api/auth/logout` | Logout user | Yes | None |
| GET | `/api/auth/me` | Get current user profile | Yes | None |
| PUT | `/api/auth/profile` | Update user profile | Yes | None |

**File:** `packages/server/src/routes/auth.js` (102 lines)  
**Controller:** `packages/server/src/controllers/authController.js` (285 lines)  
**Documentation:** `docs/API_AUTH.md`

---

### Employees (`/api/employees`)

| Method | Endpoint | Description | Auth Required | Admin Only |
|--------|----------|-------------|---------------|------------|
| GET | `/api/employees` | Get all employees (paginated) | Yes | Yes |
| POST | `/api/employees` | Create new employee | Yes | Yes |
| GET | `/api/employees/:id` | Get employee by ID | Yes | Yes |
| PUT | `/api/employees/:id` | Update employee | Yes | Yes |
| DELETE | `/api/employees/:id` | Soft delete employee | Yes | Yes |
| PUT | `/api/employees/:id/password` | Update employee password | Yes | Yes |

**File:** `packages/server/src/routes/employees.js` (107 lines)  
**Controller:** `packages/server/src/controllers/employeeController.js` (430 lines)  
**Documentation:** `docs/API_EMPLOYEES.md`

---

### Journeys (`/api/journeys`)

| Method | Endpoint | Description | Auth Required | Validation |
|--------|----------|-------------|---------------|------------|
| GET | `/api/journeys/active` | Get active journey for user | Yes | None |
| POST | `/api/journeys/start` | Start new journey | Yes | startJourneySchema |
| GET | `/api/journeys` | Get all journeys (paginated) | Yes | journeyPaginationSchema |
| GET | `/api/journeys/:id` | Get journey by ID | Yes | validateObjectId |
| PUT | `/api/journeys/:id/end` | End active journey | Yes | endJourneySchema |
| PUT | `/api/journeys/:id/cancel` | Cancel journey | Yes | validateObjectId |

**File:** `packages/server/src/routes/journeys.js` (72 lines)  
**Controller:** `packages/server/src/controllers/journeyController.js`  
**Documentation:** `docs/API_JOURNEYS.md`

---

### Expenses (`/api/expenses`)

| Method | Endpoint | Description | Auth Required | Admin Only |
|--------|----------|-------------|---------------|------------|
| POST | `/api/expenses` | Create new expense | Yes | No |
| GET | `/api/expenses` | Get all expenses (filtered) | Yes | No |
| GET | `/api/expenses/:id` | Get expense by ID | Yes | No |
| PUT | `/api/expenses/:id` | Update expense | Yes | No |
| DELETE | `/api/expenses/:id` | Delete expense | Yes | No |
| POST | `/api/expenses/bulk-approve` | Bulk approve expenses | Yes | Yes |
| POST | `/api/expenses/:id/approve` | Approve single expense | Yes | Yes |
| POST | `/api/expenses/:id/reject` | Reject expense | Yes | Yes |

**File:** `packages/server/src/routes/expenses.js` (133 lines)  
**Controllers:**  
- `packages/server/src/controllers/expenseController.js` (CRUD operations)
- `packages/server/src/controllers/approvalController.js` (Approval workflow)

**Documentation:** `docs/API_EXPENSES.md`, `docs/API_APPROVALS.md`

---

### Advances (`/api/advances`)

| Method | Endpoint | Description | Auth Required | Admin Only |
|--------|----------|-------------|---------------|------------|
| POST | `/api/advances` | Add advance payment | Yes | Yes |
| GET | `/api/advances` | Get all advances (paginated) | Yes | Yes |
| GET | `/api/advances/:id` | Get advance by ID | Yes | Yes |
| GET | `/api/advances/user/:userId` | Get user's advance history | Yes | No |

**File:** `packages/server/src/routes/advances.js`  
**Controller:** `packages/server/src/controllers/advanceController.js`  
**Documentation:** `docs/API_ADVANCES.md`

---

### Dashboard (`/api/dashboard`)

| Method | Endpoint | Description | Auth Required | Admin Only |
|--------|----------|-------------|---------------|------------|
| GET | `/api/dashboard/admin` | Get admin dashboard stats | Yes | Yes |
| GET | `/api/dashboard/user/:id` | Get user dashboard stats | Yes | No |
| GET | `/api/dashboard/monthly/:userId/:year/:month` | Get monthly summary | Yes | No |

**File:** `packages/server/src/routes/dashboard.js`  
**Controller:** `packages/server/src/controllers/dashboardController.js`  
**Documentation:** `docs/API_DASHBOARD.md`

---

### Uploads (`/api/uploads`)

| Method | Endpoint | Description | Auth Required | File Types |
|--------|----------|-------------|---------------|------------|
| POST | `/api/uploads/image` | Upload image to Cloudinary | Yes | JPG, PNG, PDF, DOC |

**File:** `packages/server/src/routes/uploads.js`
**Controller:** `packages/server/src/controllers/uploadController.js`
**Middleware:** `packages/server/src/middleware/fileUpload.js` (Multer)
**Service:** `packages/server/src/services/storageService.js` (Cloudinary)
**Documentation:** `docs/API_UPLOADS.md`

---

### Settings (`/api/settings`) **NEW in v2.0**

| Method | Endpoint | Description | Auth Required | Admin Only |
|--------|----------|-------------|---------------|------------|
| GET | `/api/settings` | Get all settings | Yes | Yes |
| GET | `/api/settings/:key` | Get setting by key | Yes | Yes |
| PUT | `/api/settings/:key` | Update setting by key | Yes | Yes |
| POST | `/api/settings/initialize` | Initialize default settings | Yes | Yes |

**File:** `packages/server/src/routes/settings.js` (56 lines)
**Controller:** `packages/server/src/controllers/settingsController.js` (227 lines)
**Model:** `packages/server/src/models/Settings.js` (145 lines)
**Documentation:** `docs/API_SETTINGS.md`

**Available Settings:**
- `RATE_PER_KM` - Rate per kilometer for petrol expense calculation (default: 8)
- `COST_PER_MACHINE_VISIT` - Cost per machine for machine visits (default: 100)

---

### Health Check

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Server health check | No |
| GET | `/` | API information | No |

**Response Example:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-24T10:00:00.000Z",
  "uptime": 12345
}
```

---

## 📊 Summary Statistics

- **Total Endpoints:** 39+
- **Authentication Endpoints:** 6
- **Employee Management:** 6
- **Journey Tracking:** 6
- **Settings Management:** 4 (NEW in v2.0)
- **Expense Management:** 8
- **Advance Payments:** 4
- **Dashboard:** 3
- **File Upload:** 1
- **Health Check:** 2

---

## 🔐 Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <access_token>
```

**Token Types:**
- **Access Token:** Expires in 1 day
- **Refresh Token:** Expires in 7 days

---

## 📝 Validation

All endpoints use Joi validation schemas defined in:
`packages/server/src/utils/validators.js` (231+ lines)

---

## 🚦 Rate Limiting

- **Login:** 5 requests per 15 minutes per IP
- **Refresh Token:** 10 requests per 15 minutes per IP
- **Global:** Configured via `packages/server/src/middleware/rateLimiter.js`

---

**For detailed API documentation, see individual files in `docs/` folder.**

