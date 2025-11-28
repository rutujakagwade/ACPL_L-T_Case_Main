# Employee Management API Documentation

## Overview

The Employee Management API provides complete CRUD operations for managing employees in the FieldX system with **Role-Based Access Control (RBAC)**.

**Base URL:** `/api/employees`

**Authentication:** All endpoints require:
- Valid JWT access token in Authorization header
- Admin or Super Admin role

### RBAC Permissions

#### Super Admin
- ✅ View all employees (admins and users)
- ✅ Create any role (superadmin, admin, user)
- ✅ Update any employee including role and assignedTo
- ✅ Delete any employee
- ✅ Assign/reassign users to admins

#### Admin
- ✅ View only users assigned to them
- ✅ Create users only (auto-assigned to them)
- ✅ Update assigned users (except role and assignedTo)
- ✅ Delete assigned users only
- ❌ Cannot create admins or superadmins
- ❌ Cannot change role or assignedTo fields
- ❌ Cannot view/modify unassigned users

#### User
- ❌ No access to employee management endpoints

---

## Endpoints

### 1. Create Employee

Create a new employee with login credentials and bank details.

**Endpoint:** `POST /api/employees`
**Access:** Admin or Super Admin

**RBAC Rules:**
- **Super Admin:** Can create any role (superadmin, admin, user) and specify assignedTo
- **Admin:** Can only create users (role: 'user'), automatically assigned to them
- **Auto-Assignment:** When admin creates a user, `assignedTo` is automatically set to the admin's ID

#### Request Headers
```
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

#### Request Body
```json
{
  "email": "john.doe@fieldx.com",
  "password": "Test@123456",
  "name": "John Doe",
  "employeeId": "EMP001",
  "role": "user",
  "bankDetails": {
    "accountNumber": "1234567890123",
    "ifscCode": "SBIN0001234",
    "bankName": "State Bank of India",
    "accountHolderName": "John Doe"
  },
  "upiId": "john@paytm",
  "isActive": true
}
```

#### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | String | Yes | Valid email address (unique) |
| `password` | String | No | Password (min 8 chars, 1 uppercase, 1 lowercase, 1 number). Auto-generated if not provided |
| `name` | String | Yes | Employee name (2-100 characters) |
| `employeeId` | String | No | Unique employee ID (3-20 alphanumeric). Auto-generated if not provided |
| `role` | String | No | 'superadmin', 'admin', or 'user' (default: 'user'). Only Super Admin can create admin/superadmin roles |
| `assignedTo` | String | No | Admin ID to assign user to (Super Admin only). Auto-set for admins creating users |
| `bankDetails` | Object | No | Bank account information |
| `bankDetails.accountNumber` | String | No | 9-18 digit account number |
| `bankDetails.ifscCode` | String | No | 11-character IFSC code (e.g., SBIN0001234) |
| `bankDetails.bankName` | String | No | Name of the bank |
| `bankDetails.accountHolderName` | String | No | Account holder name |
| `upiId` | String | No | UPI ID (e.g., username@paytm) |
| `isActive` | Boolean | No | Active status (default: true) |

#### Success Response (201 Created)
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": {
    "employee": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john.doe@fieldx.com",
      "name": "John Doe",
      "employeeId": "EMP001",
      "role": "user",
      "bankDetails": {
        "accountNumber": "1234567890123",
        "ifscCode": "SBIN0001234",
        "bankName": "State Bank of India",
        "accountHolderName": "John Doe"
      },
      "upiId": "john@paytm",
      "isActive": true,
      "advanceBalance": 0,
      "createdAt": "2025-11-16T10:30:00.000Z",
      "updatedAt": "2025-11-16T10:30:00.000Z"
    },
    "generatedPassword": "Xy9Kp2Lm4N"
  }
}
```

**Note:** `generatedPassword` is only included if password was auto-generated. Store this securely and provide to the employee.

#### Error Responses

**400 Bad Request** - Validation error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

**400 Bad Request** - Duplicate email
```json
{
  "success": false,
  "message": "Email already exists"
}
```

**400 Bad Request** - Duplicate employee ID
```json
{
  "success": false,
  "message": "Employee ID already exists"
}
```

**401 Unauthorized** - Not authenticated
```json
{
  "success": false,
  "message": "No authorization header provided"
}
```

**403 Forbidden** - Not admin
```json
{
  "success": false,
  "message": "Admin access required"
}
```

---

### 2. Get All Employees

Retrieve a paginated list of employees with optional search and filters.

        "bankDetails": {
          "accountNumber": "1234567890123",
          "ifscCode": "SBIN0001234",
          "bankName": "State Bank of India",
          "accountHolderName": "John Doe"
        },
        "upiId": "john@paytm",
        "isActive": true,
        "advanceBalance": 0,
        "lastLogin": "2025-11-16T09:00:00.000Z",
        "createdAt": "2025-11-16T08:00:00.000Z",
        "updatedAt": "2025-11-16T09:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

---

### 3. Get Employee by ID

Retrieve detailed information about a specific employee.

**Endpoint:** `GET /api/employees/:id`
**Access:** Admin only

#### URL Parameters
- `id` - Employee MongoDB ObjectId (24-character hex string)

#### Example Request
```
GET /api/employees/507f1f77bcf86cd799439011
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "employee": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john.doe@fieldx.com",
      "name": "John Doe",
      "employeeId": "EMP001",
      "role": "user",
      "bankDetails": {
        "accountNumber": "1234567890123",
        "ifscCode": "SBIN0001234",
        "bankName": "State Bank of India",
        "accountHolderName": "John Doe"
      },
      "upiId": "john@paytm",
      "isActive": true,
      "advanceBalance": 0,
      "lastLogin": "2025-11-16T09:00:00.000Z",
      "createdAt": "2025-11-16T08:00:00.000Z",
      "updatedAt": "2025-11-16T09:00:00.000Z"
    }
  }
}
```

#### Error Responses

**400 Bad Request** - Invalid ID format
```json
{
  "success": false,
  "message": "Invalid id format"
}
```

**404 Not Found** - Employee not found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

### 4. Update Employee

Update employee details (except password - use separate endpoint).

**Endpoint:** `PUT /api/employees/:id`
**Access:** Admin only

#### URL Parameters
- `id` - Employee MongoDB ObjectId

#### Request Body
All fields are optional. Include only the fields you want to update.

```json
{
  "email": "john.updated@fieldx.com",
  "name": "John Updated",
  "employeeId": "EMP002",
  "role": "admin",
  "bankDetails": {
    "accountNumber": "9876543210123",
    "ifscCode": "HDFC0001234",
    "bankName": "HDFC Bank",
    "accountHolderName": "John Updated"
  },
  "upiId": "johnupdated@paytm",
  "isActive": false
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Employee updated successfully",
  "data": {
    "employee": {
      "id": "507f1f77bcf86cd799439011",
      "email": "john.updated@fieldx.com",
      "name": "John Updated",
      "employeeId": "EMP002",
      "role": "admin",
      "bankDetails": {
        "accountNumber": "9876543210123",
        "ifscCode": "HDFC0001234",
        "bankName": "HDFC Bank",
        "accountHolderName": "John Updated"
      },
      "upiId": "johnupdated@paytm",
      "isActive": false,
      "advanceBalance": 0,
      "createdAt": "2025-11-16T08:00:00.000Z",
      "updatedAt": "2025-11-16T11:00:00.000Z"
    }
  }
}
```

#### Error Responses

**400 Bad Request** - Trying to update password
```json
{
  "success": false,
  "message": "Use the password update endpoint to change password"
}
```

**400 Bad Request** - Email already exists
```json
{
  "success": false,
  "message": "Email already exists"
}
```

**400 Bad Request** - Employee ID already exists
```json
{
  "success": false,
  "message": "Employee ID already exists"
}
```

**404 Not Found** - Employee not found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

### 5. Delete Employee (Soft Delete)

Deactivate an employee by setting `isActive` to false. This is a soft delete - the employee record remains in the database.

**Endpoint:** `DELETE /api/employees/:id`
**Access:** Admin only

#### URL Parameters
- `id` - Employee MongoDB ObjectId

#### Example Request
```
DELETE /api/employees/507f1f77bcf86cd799439011
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Employee deleted successfully"
}
```

#### Error Responses

**400 Bad Request** - Trying to delete yourself
```json
{
  "success": false,
  "message": "You cannot delete your own account"
}
```

**404 Not Found** - Employee not found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

### 6. Update Employee Password

Update an employee's password (admin only).

**Endpoint:** `PUT /api/employees/:id/password`
**Access:** Admin only

#### URL Parameters
- `id` - Employee MongoDB ObjectId

#### Request Body
```json
{
  "newPassword": "NewPassword@123",
  "confirmPassword": "NewPassword@123"
}
```

#### Field Descriptions
- `newPassword` - New password (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
- `confirmPassword` - Must match newPassword

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

#### Error Responses

**400 Bad Request** - Passwords don't match
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "confirmPassword",
      "message": "Passwords do not match"
    }
  ]
}
```

**404 Not Found** - Employee not found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

## Usage Examples

### JavaScript/Fetch

#### Create Employee
```javascript
const createEmployee = async (employeeData, adminToken) => {
  const response = await fetch('http://72.61.227.176:5000/api/employees', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(employeeData)
  });

  const data = await response.json();

  if (data.success) {
    console.log('Employee created:', data.data.employee);
    if (data.data.generatedPassword) {
      console.log('Generated password:', data.data.generatedPassword);
    }
  }

  return data;
};
```

#### Get All Employees with Search
```javascript
const getEmployees = async (adminToken, filters = {}) => {
  const params = new URLSearchParams(filters);

  const response = await fetch(`http://72.61.227.176:5000/api/employees?${params}`, {
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });

  const data = await response.json();
  return data;
};

// Usage
const employees = await getEmployees(adminToken, {
  page: 1,
  limit: 20,
  search: 'john',
  role: 'user',
  isActive: true
});
```

#### Update Employee
```javascript
const updateEmployee = async (employeeId, updates, adminToken) => {
  const response = await fetch(`http://72.61.227.176:5000/api/employees/${employeeId}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });

  return await response.json();
};
```

### cURL

#### Create Employee
```bash
curl -X POST http://72.61.227.176:5000/api/employees \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@fieldx.com",
    "name": "John Doe",
    "role": "user"
  }'
```

#### Get All Employees
```bash
curl -X GET "http://72.61.227.176:5000/api/employees?page=1&limit=10&search=john" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### Update Employee
```bash
curl -X PUT http://72.61.227.176:5000/api/employees/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Updated",
    "upiId": "johnupdated@paytm"
  }'
```

#### Delete Employee
```bash
curl -X DELETE http://72.61.227.176:5000/api/employees/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### Update Password
```bash
curl -X PUT http://72.61.227.176:5000/api/employees/507f1f77bcf86cd799439011/password \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "newPassword": "NewPassword@123",
    "confirmPassword": "NewPassword@123"
  }'
```

---

## Validation Rules

### Email
- Must be valid email format
- Converted to lowercase
- Must be unique across all employees

### Password
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- Auto-generated if not provided (10 characters)

### Employee ID
- 3-20 alphanumeric characters
- Converted to uppercase
- Must be unique across all employees
- Auto-generated if not provided (format: EMP + 6 random digits)

### IFSC Code
- Exactly 11 characters
- Format: 4 letters + 0 + 6 alphanumeric (e.g., SBIN0001234)
- Converted to uppercase

### UPI ID
- Format: username@provider
- Converted to lowercase
- Example: john@paytm, user@upi

### Bank Account Number
- 9-18 digits only

---

## Audit Logging

All employee operations are automatically logged to the Audit collection:

- **employee_created** - When a new employee is created
- **employee_updated** - When employee details are updated
- **employee_deleted** - When an employee is soft deleted
- **password_updated** - When an employee's password is changed

Each audit log includes:
- Action performed
- Admin who performed the action
- Target employee
- Metadata (fields updated, employee ID, etc.)
- IP address
- User agent
- Timestamp
- Severity level

---

## Security Features

1. **Admin-Only Access**: All endpoints require admin role
2. **Password Security**: Passwords are hashed with bcrypt (10 salt rounds)
3. **No Password in Responses**: Password field is never returned in API responses
4. **Soft Delete**: Employees are deactivated, not permanently deleted
5. **Self-Protection**: Admins cannot delete their own account
6. **Audit Trail**: All actions are logged for security monitoring
7. **Input Validation**: All inputs are validated with Joi schemas
8. **Unique Constraints**: Email and employeeId must be unique

---

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Specific error message"
    }
  ]
}
```

Common HTTP status codes:
- **200** - Success
- **201** - Created
- **400** - Bad Request (validation error, duplicate, etc.)
- **401** - Unauthorized (not authenticated)
- **403** - Forbidden (not admin)
- **404** - Not Found
- **500** - Internal Server Error

---

## Best Practices

1. **Store Generated Passwords Securely**: When creating employees without passwords, the API returns a generated password. Store this securely and provide it to the employee through a secure channel.

2. **Use Pagination**: Always use pagination when fetching employee lists to avoid performance issues.

3. **Search Efficiently**: Use the search parameter to filter employees by name, email, or employee ID.

4. **Soft Delete**: Use the DELETE endpoint to deactivate employees rather than permanently removing them. This preserves audit trails and historical data.

5. **Update Passwords Separately**: Use the dedicated password update endpoint rather than trying to update passwords through the general update endpoint.

6. **Validate Before Sending**: Validate data on the client side before sending to reduce unnecessary API calls.

7. **Handle Errors Gracefully**: Always check the `success` field in responses and handle errors appropriately.

---

## Next Steps

- Implement journey tracking (STEP 5)
- Add expense management (STEP 6)
- Create approval workflows (STEP 7)

For authentication documentation, see `docs/API_AUTH.md`

