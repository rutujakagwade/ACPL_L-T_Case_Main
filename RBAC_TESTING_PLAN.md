# RBAC Testing Plan

## Overview
Comprehensive testing plan for the three-tier Role-Based Access Control (RBAC) system in FieldX.

**Test Environment:** Development/Staging
**Test Data:** Use seed script (`packages/server/scripts/seed.js`)
**Date:** 2025-11-24

---

## Pre-Testing Setup

### 1. Database Setup
```bash
# Navigate to server directory
cd packages/server

# Run seed script to create test users
node scripts/seed.js
```

### 2. Test Accounts

| Role | Email | Password | Employee ID | Manages |
|------|-------|----------|-------------|---------|
| Super Admin | superadmin@fieldx.com | Superadmin@001 | SA001 | All users |
| Admin 1 | admin1@fieldx.com | Admin@001 | AD001 | FA001, FA002 |
| Admin 2 | admin2@fieldx.com | Admin@002 | AD002 | FA003 |
| User 1 | user1@fieldx.com | User@001 | FA001 | - |
| User 2 | user2@fieldx.com | User@002 | FA002 | - |
| User 3 | user3@fieldx.com | User@003 | FA003 | - |

### 3. Testing Tools
- **API Testing:** Postman, Thunder Client, or curl
- **Web Testing:** Chrome/Firefox DevTools
- **Mobile Testing:** Expo Go or Android Emulator

---

## Test Cases

## Category 1: Authentication & Authorization

### TC-001: Super Admin Login
**Role:** Super Admin
**Endpoint:** `POST /api/auth/login`
**Test Data:**
```json
{
  "email": "superadmin@fieldx.com",
  "password": "Superadmin@001"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ Returns access token and refresh token
- ✅ Token payload includes `role: "superadmin"`

### TC-002: Admin Login
**Role:** Admin
**Endpoint:** `POST /api/auth/login`
**Test Data:**
```json
{
  "email": "admin1@fieldx.com",
  "password": "Admin@001"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ Returns access token and refresh token
- ✅ Token payload includes `role: "admin"`

### TC-003: User Login
**Role:** User
**Endpoint:** `POST /api/auth/login`
**Test Data:**
```json
{
  "email": "user1@fieldx.com",
  "password": "User@001"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ Returns access token and refresh token
- ✅ Token payload includes `role: "user"`

### TC-004: Public Registration Blocked
**Role:** None (Public)
**Endpoint:** `POST /api/auth/register`
**Test Data:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test@123"
}
```
**Expected Result:**
- ✅ Status: 401 Unauthorized
- ✅ Message: "Authentication required"

### TC-005: User Cannot Register
**Role:** User
**Endpoint:** `POST /api/auth/register`
**Headers:** `Authorization: Bearer <user_token>`
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Super Admin access required"

### TC-006: Admin Cannot Register
**Role:** Admin
**Endpoint:** `POST /api/auth/register`
**Headers:** `Authorization: Bearer <admin_token>`
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Super Admin access required"

### TC-007: Super Admin Can Register
**Role:** Super Admin
**Endpoint:** `POST /api/auth/register`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Test Data:**
```json
{
  "name": "New Admin",
  "email": "newadmin@fieldx.com",
  "password": "NewAdmin@001",
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 201 Created
- ✅ New admin account created

---

## Category 2: Employee Management

### TC-101: Super Admin Views All Employees
**Role:** Super Admin
**Endpoint:** `GET /api/employees`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns all 6 users (1 superadmin, 2 admins, 3 users)

### TC-102: Admin Views Only Assigned Employees
**Role:** Admin 1
**Endpoint:** `GET /api/employees`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only 2 users (FA001, FA002)
- ✅ Does NOT include FA003

### TC-103: Admin Cannot View Unassigned Employee
**Role:** Admin 1
**Endpoint:** `GET /api/employees/<user3_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-104: Admin Creates User - Auto Assignment
**Role:** Admin 1
**Endpoint:** `POST /api/employees`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "New Field Agent",
  "email": "newuser@fieldx.com",
  "password": "NewUser@001",
  "role": "user"
}
```
**Expected Result:**
- ✅ Status: 201 Created
- ✅ New user created with `assignedTo: <admin1_id>`
- ✅ Admin 1 can see this user in their employee list

### TC-105: Admin Cannot Create Admin
**Role:** Admin 1
**Endpoint:** `POST /api/employees`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "New Admin",
  "email": "newadmin2@fieldx.com",
  "password": "NewAdmin@002",
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Only Super Admin can create admin or superadmin accounts"

### TC-106: Admin Cannot Update Unassigned User
**Role:** Admin 1
**Endpoint:** `PUT /api/employees/<user3_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "Updated Name"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-107: Admin Cannot Change User Role
**Role:** Admin 1
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Only Super Admin can change role or assignedTo"

### TC-108: Super Admin Can Change Role
**Role:** Super Admin
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Test Data:**
```json
{
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ User role updated to admin

### TC-109: Super Admin Can Reassign User
**Role:** Super Admin
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Test Data:**
```json
{
  "assignedTo": "<admin2_id>"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ User reassigned to Admin 2
- ✅ Admin 1 can no longer see this user
- ✅ Admin 2 can now see this user

---

## Category 3: Expense Management

### TC-201: Super Admin Views All Expenses
**Role:** Super Admin
**Endpoint:** `GET /api/expenses`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns all expenses from all users

### TC-202: Admin Views Only Assigned Users' Expenses
**Role:** Admin 1
**Endpoint:** `GET /api/expenses`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only expenses from FA001 and FA002
- ✅ Does NOT include expenses from FA003

### TC-203: User Views Only Own Expenses
**Role:** User 1
**Endpoint:** `GET /api/expenses`
**Headers:** `Authorization: Bearer <user1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only User 1's expenses
- ✅ Does NOT include other users' expenses

### TC-204: Admin Approves Assigned User Expense
**Role:** Admin 1
**Endpoint:** `POST /api/approvals/approve/<expense_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:** Use expense from User 1
```json
{
  "approvedOption": 1,
  "adminNotes": "Approved"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ Expense approved successfully

### TC-205: Admin Cannot Approve Unassigned User Expense
**Role:** Admin 1
**Endpoint:** `POST /api/approvals/approve/<expense_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:** Use expense from User 3 (assigned to Admin 2)
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied. You can only approve expenses from users assigned to you."

### TC-206: Admin Bulk Approve - Filters Inaccessible
**Role:** Admin 1
**Endpoint:** `POST /api/approvals/bulk-approve`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "expenseIds": ["<user1_expense_id>", "<user3_expense_id>"],
  "approvedOption": 1
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ Only User 1's expense approved
- ✅ User 3's expense skipped (not accessible)

---

## Category 4: Journey Management

### TC-301: Admin Views Only Assigned Users' Journeys
**Role:** Admin 1
**Endpoint:** `GET /api/journeys`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only journeys from FA001 and FA002

### TC-302: Admin Cannot View Unassigned User Journey
**Role:** Admin 1
**Endpoint:** `GET /api/journeys/<journey_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:** Use journey from User 3
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-303: User Views Only Own Journeys
**Role:** User 1
**Endpoint:** `GET /api/journeys`
**Headers:** `Authorization: Bearer <user1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only User 1's journeys

---

## Category 5: Advance Management

### TC-401: Admin Adds Advance to Assigned User
**Role:** Admin 1
**Endpoint:** `POST /api/advances`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "userId": "<user1_id>",
  "amount": 5000,
  "description": "Monthly advance"
}
```
**Expected Result:**
- ✅ Status: 201 Created
- ✅ Advance added successfully

### TC-402: Admin Cannot Add Advance to Unassigned User
**Role:** Admin 1
**Endpoint:** `POST /api/advances`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "userId": "<user3_id>",
  "amount": 5000,
  "description": "Monthly advance"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-403: Admin Views Only Assigned Users' Advances
**Role:** Admin 1
**Endpoint:** `GET /api/advances?userId=<user_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns advances only for assigned users

---

## Category 6: Dashboard Statistics

### TC-501: Super Admin Dashboard - System Wide
**Role:** Super Admin
**Endpoint:** `GET /api/dashboard/admin`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Statistics include all users (FA001, FA002, FA003)
- ✅ Total expenses from all users
- ✅ Total journeys from all users

### TC-502: Admin Dashboard - Assigned Users Only
**Role:** Admin 1
**Endpoint:** `GET /api/dashboard/admin`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Statistics include only FA001 and FA002
- ✅ Does NOT include FA003's data

### TC-503: Admin Cannot View Unassigned User Dashboard
**Role:** Admin 1
**Endpoint:** `GET /api/dashboard/user/<user3_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-504: User Views Own Dashboard
**Role:** User 1
**Endpoint:** `GET /api/dashboard/user`
**Headers:** `Authorization: Bearer <user1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only User 1's statistics

---

## Category 7: Edge Cases & Security

### TC-601: Token Without Role
**Test:** Manually create JWT without role field
**Expected Result:**
- ✅ All protected endpoints return 403 Forbidden

### TC-602: Invalid Role in Token
**Test:** Manually create JWT with `role: "invalid"`
**Expected Result:**
- ✅ All protected endpoints return 403 Forbidden

### TC-603: Admin Tries to Escalate Own Role
**Role:** Admin 1
**Endpoint:** `PUT /api/employees/<admin1_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "role": "superadmin"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Only Super Admin can change role"

### TC-604: User Tries to Access Admin Endpoint
**Role:** User 1
**Endpoint:** `GET /api/employees`
**Headers:** `Authorization: Bearer <user1_token>`
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Admin access required"

### TC-605: Expired Token
**Test:** Use expired access token
**Expected Result:**
- ✅ Status: 401 Unauthorized
- ✅ Message: "Token expired"

### TC-606: SQL Injection in assignedTo
**Role:** Super Admin
**Endpoint:** `POST /api/employees`
**Test Data:**
```json
{
  "name": "Test",
  "email": "test@test.com",
  "password": "Test@123",
  "assignedTo": "'; DROP TABLE users; --"
}
```
**Expected Result:**
- ✅ Status: 400 Bad Request
- ✅ Validation error

---

## Test Execution Checklist

### Phase 1: Authentication (TC-001 to TC-007)
- [ ] All login tests pass
- [ ] Registration properly restricted
- [ ] Tokens include correct role

### Phase 2: Employee Management (TC-101 to TC-109)
- [ ] Role-based filtering works
- [ ] Auto-assignment works
- [ ] Role change restrictions work
- [ ] Access controls enforced

### Phase 3: Expense Management (TC-201 to TC-206)
- [ ] Expense filtering by role works
- [ ] Approval restrictions work
- [ ] Bulk operations filter correctly

### Phase 4: Journey Management (TC-301 to TC-303)
- [ ] Journey filtering by role works
- [ ] Access controls enforced

### Phase 5: Advance Management (TC-401 to TC-403)
- [ ] Advance operations restricted properly
- [ ] Filtering works correctly

### Phase 6: Dashboard (TC-501 to TC-504)
- [ ] Statistics calculated per role
- [ ] Data isolation maintained

### Phase 7: Security (TC-601 to TC-606)
- [ ] All edge cases handled
- [ ] No security vulnerabilities

---

## Automated Testing Script

Create a test script at `packages/server/scripts/testRBAC.js`:

```javascript
// Run all RBAC tests automatically
const axios = require('axios');

const BASE_URL = 'http://72.61.227.176:5000/api';
const users = {
  superadmin: { email: 'superadmin@fieldx.com', password: 'Superadmin@001' },
  admin1: { email: 'admin1@fieldx.com', password: 'Admin@001' },
  admin2: { email: 'admin2@fieldx.com', password: 'Admin@002' },
  user1: { email: 'user1@fieldx.com', password: 'User@001' },
  user2: { email: 'user2@fieldx.com', password: 'User@002' },
  user3: { email: 'user3@fieldx.com', password: 'User@003' }
};

// Add test implementation here
```

---

## Success Criteria

All test cases must pass with:
- ✅ Correct HTTP status codes
- ✅ Proper error messages
- ✅ Data isolation maintained
- ✅ No unauthorized access
- ✅ Auto-assignment working
- ✅ Role restrictions enforced

---

## Reporting

Document results in format:
```
Test Case: TC-XXX
Status: PASS/FAIL
Expected: <expected result>
Actual: <actual result>
Notes: <any observations>
```

---

**Total Test Cases:** 30+
**Estimated Testing Time:** 3-4 hours
**Priority:** HIGH - Must pass before production deployment
**Role:** Admin 1
**Endpoint:** `POST /api/employees`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "New Field Agent",
  "email": "newuser@fieldx.com",
  "password": "NewUser@001",
  "role": "user"
}
```
**Expected Result:**
- ✅ Status: 201 Created
- ✅ New user created with `assignedTo: <admin1_id>`
- ✅ Admin 1 can see this user in their employee list

### TC-105: Admin Cannot Create Admin
**Role:** Admin 1
**Endpoint:** `POST /api/employees`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "New Admin",
  "email": "newadmin2@fieldx.com",
  "password": "NewAdmin@002",
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Only Super Admin can create admin or superadmin accounts"

### TC-106: Admin Cannot Update Unassigned User
**Role:** Admin 1
**Endpoint:** `PUT /api/employees/<user3_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "name": "Updated Name"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Access denied"

### TC-107: Admin Cannot Change User Role
**Role:** Admin 1
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <admin1_token>`
**Test Data:**
```json
{
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 403 Forbidden
- ✅ Message: "Only Super Admin can change role or assignedTo"

### TC-108: Super Admin Can Change Role
**Role:** Super Admin
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Test Data:**
```json
{
  "role": "admin"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ User role updated to admin

### TC-109: Super Admin Can Reassign User
**Role:** Super Admin
**Endpoint:** `PUT /api/employees/<user1_id>`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Test Data:**
```json
{
  "assignedTo": "<admin2_id>"
}
```
**Expected Result:**
- ✅ Status: 200
- ✅ User reassigned to Admin 2
- ✅ Admin 1 can no longer see this user
- ✅ Admin 2 can now see this user

---

## Category 3: Expense Management

### TC-201: Super Admin Views All Expenses
**Role:** Super Admin
**Endpoint:** `GET /api/expenses`
**Headers:** `Authorization: Bearer <superadmin_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns all expenses from all users

### TC-202: Admin Views Only Assigned Users' Expenses
**Role:** Admin 1
**Endpoint:** `GET /api/expenses`
**Headers:** `Authorization: Bearer <admin1_token>`
**Expected Result:**
- ✅ Status: 200
- ✅ Returns only expenses from FA001 and FA002
- ✅ Does NOT include expenses from FA003


