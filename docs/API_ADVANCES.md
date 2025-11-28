# Advance Payment API Documentation

**Version:** 1.0  
**Base URL:** `http://72.61.227.176:5000/api`  
**Authentication:** Required (JWT Bearer Token)

---

## Table of Contents

1. [Overview](#overview)
2. [Endpoints](#endpoints)
   - [Add Advance Payment](#1-add-advance-payment)
   - [Get All Advances](#2-get-all-advances)
   - [Get Advance by ID](#3-get-advance-by-id)
   - [Get Advance History](#4-get-advance-history)
3. [Data Models](#data-models)
4. [Error Handling](#error-handling)
5. [Usage Examples](#usage-examples)
6. [Testing](#testing)

---

## Overview

The Advance Payment API manages advance payments given to employees. Admins can add advances, which increase the employee's balance. The system tracks all transactions and calculates running balances.

### Key Features

- ✅ Add advance payments (admin only)
- ✅ Track payment methods and transaction references
- ✅ Upload proof documents via Cloudinary
- ✅ Calculate running balance (advances - approved expenses)
- ✅ Filter advances by user, status, date range, payment method
- ✅ Pagination support
- ✅ Comprehensive audit logging

### Business Logic

**Balance Calculation:**
```
Current Balance = Total Advances - Total Approved Expenses
```

**Transaction Flow:**
1. Admin adds advance payment
2. System creates advance record
3. User's `advanceBalance` is updated
4. Audit record is created
5. Balance is recalculated

---

## Endpoints

### 1. Add Advance Payment

Add an advance payment to an employee's account.

**Endpoint:** `POST /api/advances`  
**Access:** Admin only  
**Authentication:** Required

#### Request Body

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "amount": 5000,
  "description": "Monthly travel advance",
  "notes": "Advance for November 2025",
  "proofUrl": "https://res.cloudinary.com/.../proof.jpg",
  "paymentMethod": "bank_transfer",
  "transactionReference": "TXN123456"
}
```

#### Request Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | String (ObjectId) | Yes | Employee ID to receive advance |
| `amount` | Number | Yes | Advance amount (must be > 0) |
| `description` | String | No | Brief description (max 200 chars) |
| `notes` | String | No | Additional notes (max 500 chars) |
| `proofUrl` | String (URL) | No | Cloudinary URL of payment proof |
| `paymentMethod` | String | No | Payment method: `cash`, `bank_transfer`, `upi`, `cheque`, `other` (default: `bank_transfer`) |
| `transactionReference` | String | No | Transaction reference number (max 100 chars) |

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Advance payment added successfully",
  "data": {
    "advance": {
      "_id": "507f1f77bcf86cd799439012",
      "userId": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@fieldx.com",
        "employeeId": "EMP001",
        "advanceBalance": 5000
      },
      "amount": 5000,
      "description": "Monthly travel advance",
      "notes": "Advance for November 2025",
      "proofUrl": "https://res.cloudinary.com/.../proof.jpg",
      "paymentMethod": "bank_transfer",
      "transactionReference": "TXN123456",
      "status": "completed",
      "date": "2025-11-16T10:30:00.000Z",
      "addedBy": {
        "_id": "507f1f77bcf86cd799439010",
        "name": "Admin User",
        "email": "admin@fieldx.com",
        "employeeId": "ADMIN001"
      },
      "createdAt": "2025-11-16T10:30:00.000Z",
      "updatedAt": "2025-11-16T10:30:00.000Z"
    },
    "previousBalance": 0,
    "newBalance": 5000
  }
}
```

#### Error Responses

**404 Not Found** - Employee not found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

**400 Bad Request** - Validation error
```json
{
  "success": false,
  "message": "Amount must be greater than 0"
}
```

**403 Forbidden** - Non-admin user
```json
{
  "success": false,
  "message": "Admin access required"
}
```

---

### 2. Get All Advances

Retrieve all advances with optional filters and pagination.

**Endpoint:** `GET /api/advances`  
**Access:** Admin only  
**Authentication:** Required

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | String (ObjectId) | No | Filter by employee ID |
| `status` | String | No | Filter by status: `pending`, `completed`, `cancelled` |
| `dateFrom` | String (ISO Date) | No | Filter from date (inclusive) |
| `dateTo` | String (ISO Date) | No | Filter to date (inclusive) |
| `paymentMethod` | String | No | Filter by payment method |
| `page` | Number | No | Page number (default: 1) |
| `limit` | Number | No | Items per page (default: 10, max: 100) |
| `sortBy` | String | No | Sort field: `date`, `amount`, `createdAt` (default: `date`) |
| `sortOrder` | String | No | Sort order: `asc`, `desc` (default: `desc`) |

#### Example Request

```
GET /api/advances?userId=507f1f77bcf86cd799439011&status=completed&page=1&limit=10
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Advances retrieved successfully",
  "data": {
    "advances": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "userId": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "John Doe",
          "email": "john@fieldx.com",
          "employeeId": "EMP001",
          "advanceBalance": 5000
        },
        "amount": 5000,
        "description": "Monthly travel advance",
        "status": "completed",
        "date": "2025-11-16T10:30:00.000Z",
        "addedBy": {
          "_id": "507f1f77bcf86cd799439010",
          "name": "Admin User"
        }
      }
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "limit": 10,
      "pages": 2
    }
  }
}
```

---

### 3. Get Advance by ID

Retrieve a specific advance by its ID.

**Endpoint:** `GET /api/advances/:id`
**Access:** Admin and user (own data only)
**Authentication:** Required

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | String (ObjectId) | Yes | Advance ID |

#### Example Request

```
GET /api/advances/507f1f77bcf86cd799439012
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Advance retrieved successfully",
  "data": {
    "advance": {
      "_id": "507f1f77bcf86cd799439012",
      "userId": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@fieldx.com",
        "employeeId": "EMP001",
        "advanceBalance": 5000
      },
      "amount": 5000,
      "description": "Monthly travel advance",
      "notes": "Advance for November 2025",
      "proofUrl": "https://res.cloudinary.com/.../proof.jpg",
      "paymentMethod": "bank_transfer",
      "transactionReference": "TXN123456",
      "status": "completed",
      "date": "2025-11-16T10:30:00.000Z",
      "addedBy": {
        "_id": "507f1f77bcf86cd799439010",
        "name": "Admin User",
        "email": "admin@fieldx.com"
      },
      "createdAt": "2025-11-16T10:30:00.000Z",
      "updatedAt": "2025-11-16T10:30:00.000Z"
    }
  }
}
```

#### Error Responses

**404 Not Found** - Advance not found
```json
{
  "success": false,
  "message": "Advance not found"
}
```

**403 Forbidden** - User trying to access another user's advance
```json
{
  "success": false,
  "message": "You do not have permission to view this advance"
}
```

---

### 4. Get Advance History

Retrieve complete advance history for a user with running balance calculation.

**Endpoint:** `GET /api/advances/user/:userId`
**Access:** Admin and user (own data only)
**Authentication:** Required

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | String (ObjectId) | Yes | Employee ID |

#### Example Request

```
GET /api/advances/user/507f1f77bcf86cd799439011
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Advance history retrieved successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@fieldx.com",
      "employeeId": "EMP001",
      "currentBalance": 3500
    },
    "summary": {
      "totalAdvances": 8000,
      "totalExpenses": 4500,
      "currentBalance": 3500,
      "advanceCount": 3,
      "expenseCount": 5
    },
    "transactions": [
      {
        "type": "advance",
        "date": "2025-11-01T10:00:00.000Z",
        "amount": 5000,
        "description": "Monthly travel advance",
        "reference": "507f1f77bcf86cd799439012",
        "addedBy": {
          "name": "Admin User"
        },
        "paymentMethod": "bank_transfer",
        "transactionReference": "TXN123456",
        "proofUrl": "https://res.cloudinary.com/.../proof.jpg",
        "runningBalance": 5000
      },
      {
        "type": "expense",
        "date": "2025-11-05T14:30:00.000Z",
        "amount": -1200,
        "description": "Client meeting travel",
        "reference": "507f1f77bcf86cd799439013",
        "expenseType": "journey",
        "runningBalance": 3800
      },
      {
        "type": "advance",
        "date": "2025-11-10T09:00:00.000Z",
        "amount": 3000,
        "description": "Additional advance",
        "reference": "507f1f77bcf86cd799439014",
        "addedBy": {
          "name": "Admin User"
        },
        "paymentMethod": "upi",
        "runningBalance": 6800
      },
      {
        "type": "expense",
        "date": "2025-11-12T16:00:00.000Z",
        "amount": -3300,
        "description": "Multiple expenses approved",
        "reference": "507f1f77bcf86cd799439015",
        "expenseType": "food",
        "runningBalance": 3500
      }
    ]
  }
}
```

#### Transaction Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `type` | String | Transaction type: `advance` or `expense` |
| `date` | String (ISO Date) | Transaction date |
| `amount` | Number | Amount (positive for advances, negative for expenses) |
| `description` | String | Transaction description |
| `reference` | String (ObjectId) | Reference to advance or expense document |
| `runningBalance` | Number | Balance after this transaction |
| `addedBy` | Object | Admin who added the advance (only for advances) |
| `paymentMethod` | String | Payment method (only for advances) |
| `transactionReference` | String | Transaction reference (only for advances) |
| `proofUrl` | String | Proof document URL (only for advances) |
| `expenseType` | String | Expense type (only for expenses) |

---

## Data Models

### Advance Model

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User'),
  amount: Number (required, min: 0.01),
  date: Date (required, default: now),
  proofUrl: String,
  proofFilename: String,
  notes: String (max: 500),
  description: String (max: 200),
  addedBy: ObjectId (ref: 'User', required),
  paymentMethod: String (enum: ['cash', 'bank_transfer', 'upi', 'cheque', 'other']),
  transactionReference: String,
  status: String (enum: ['pending', 'completed', 'cancelled'], default: 'completed'),
  isDeleted: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Balance Calculation

```javascript
const calculateBalance = async (userId) => {
  // Get all completed advances
  const advances = await Advance.find({
    userId,
    status: 'completed',
    isDeleted: false
  });
  const totalAdvances = advances.reduce((sum, a) => sum + a.amount, 0);

  // Get all approved expenses
  const expenses = await Expense.find({
    userId,
    status: 'approved'
  });
  const totalExpenses = expenses.reduce((sum, e) => sum + e.approvedAmount, 0);

  return totalAdvances - totalExpenses;
};
```

---

## Error Handling

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (no token or invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (resource doesn't exist) |
| 500 | Internal Server Error |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (in development only)"
}
```

---

## Usage Examples

### JavaScript (Axios)

```javascript
const axios = require('axios');

const API_URL = 'http://72.61.227.176:5000/api';
const token = 'your_jwt_token_here';

// Add advance payment
const addAdvance = async () => {
  try {
    const response = await axios.post(
      `${API_URL}/advances`,
      {
        userId: '507f1f77bcf86cd799439011',
        amount: 5000,
        description: 'Monthly travel advance',
        paymentMethod: 'bank_transfer'
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Advance added:', response.data);
    console.log('New balance:', response.data.data.newBalance);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Get advance history
const getHistory = async (userId) => {
  try {
    const response = await axios.get(
      `${API_URL}/advances/user/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('Summary:', response.data.data.summary);
    console.log('Transactions:', response.data.data.transactions);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};
```

### cURL

```bash
# Add advance payment
curl -X POST http://72.61.227.176:5000/api/advances \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "507f1f77bcf86cd799439011",
    "amount": 5000,
    "description": "Monthly travel advance",
    "paymentMethod": "bank_transfer"
  }'

# Get all advances
curl -X GET "http://72.61.227.176:5000/api/advances?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get advance history
curl -X GET http://72.61.227.176:5000/api/advances/user/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Testing

### Running Tests

```bash
# Make sure MongoDB is running and server is started
node packages/server/scripts/testAdvances.js
```

### Test Coverage

The test script (`testAdvances.js`) includes:

1. ✅ Admin login
2. ✅ Create test employee
3. ✅ Add advance payment
4. ✅ Add advance with proof URL
5. ✅ Validate amount > 0
6. ✅ Get all advances
7. ✅ Get advances with filters
8. ✅ Get advance by ID
9. ✅ Get advance history
10. ✅ Pagination
11. ✅ Non-admin cannot add advance
12. ✅ Balance calculation accuracy

### Expected Test Output

```
========================================
ADVANCE PAYMENT TEST SUITE
========================================

--- Authentication Tests ---
✓ Admin login

--- Setup Tests ---
✓ Create test employee

--- Create Advance Tests ---
✓ Add advance payment
✓ Add advance with proof URL

--- Validation Tests ---
✓ Validate amount > 0

--- Read Tests ---
✓ Get all advances
✓ Get advances with filters
✓ Get advance by ID
✓ Get advance history

--- Pagination Tests ---
✓ Pagination

--- Authorization Tests ---
✓ Non-admin cannot add advance

--- Balance Calculation Tests ---
✓ Balance calculation accuracy

========================================
TEST RESULTS
========================================
Passed: 12
Failed: 0
Total:  12
========================================
```

---

## Troubleshooting

### Common Issues

**Issue:** "Employee not found"
- **Solution:** Verify the `userId` exists in the database

**Issue:** "Admin access required"
- **Solution:** Ensure you're using an admin token, not a regular user token

**Issue:** "Amount must be greater than 0"
- **Solution:** Provide a positive number for the amount field

**Issue:** "Invalid token"
- **Solution:** Check if token is expired or malformed. Use refresh token to get new access token

**Issue:** "Balance mismatch"
- **Solution:** Recalculate balance using the `calculateBalance` utility function

---

## Best Practices

1. **Always validate user exists** before adding advance
2. **Upload proof documents** to Cloudinary first, then use the URL
3. **Use meaningful descriptions** for better tracking
4. **Include transaction references** for bank transfers
5. **Check balance regularly** to ensure accuracy
6. **Use pagination** for large datasets
7. **Filter by date range** for monthly reports
8. **Audit all operations** for compliance

---

**API Version:** 1.0
**Last Updated:** 2025-11-16
**Maintained by:** FieldX Development Team


