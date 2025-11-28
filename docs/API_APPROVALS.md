# Approval Workflow API Documentation

## Overview

The Approval Workflow API provides endpoints for admins to approve or reject employee expenses. It supports three distance options for journey expenses (system-calculated, user manual, or admin override) and includes bulk approval functionality for efficient processing of low-variance expenses.

## Base URL

```
http://72.61.227.176:5000/api/expenses
```

## Authentication

All endpoints require JWT authentication with **admin role**. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

**Note:** Only users with `role: 'admin'` can access these endpoints.

## Endpoints

### 1. Approve Expense

Approve a pending expense with one of three distance options.

**Endpoint:** `POST /api/expenses/:id/approve`

**Request Body:**

```json
{
  "approvedOption": 1,
  "adminDistance": 17.0,
  "adminNotes": "Approved with system distance"
}
```

**Approved Options:**
- **Option 1**: Use system-calculated distance
- **Option 2**: Use user's manual distance
- **Option 3**: Use admin override distance (requires `adminDistance`)

**Request Body Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `approvedOption` | number | Yes | Must be 1, 2, or 3 |
| `adminDistance` | number | Conditional | Required if `approvedOption` is 3 |
| `adminNotes` | string | No | Admin notes (max 1000 characters) |

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Expense approved successfully",
  "data": {
    "expense": {
      "_id": "673456def789012345678901",
      "userId": {
        "_id": "672345abc123def456789012",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "employeeId": "EMP001"
      },
      "type": "journey",
      "description": "Client meeting travel",
      "amount": 124,
      "systemDistance": 15.5,
      "manualDistance": 18.0,
      "status": "approved",
      "approvedOption": 1,
      "approvedAmount": 124,
      "approvedBy": {
        "_id": "672345abc123def456789013",
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "approvedAt": "2025-11-16T15:00:00.000Z",
      "adminNotes": "Approved with system distance"
    },
    "userBalance": {
      "previous": 10000,
      "current": 9876,
      "deducted": 124
    }
  }
}
```

**Approval Logic:**

```javascript
if (approvedOption === 1) {
  finalAmount = systemDistance × distanceRate
}
if (approvedOption === 2) {
  finalAmount = manualDistance × distanceRate
}
if (approvedOption === 3) {
  finalAmount = adminDistance × distanceRate
}

// For non-journey expenses
finalAmount = expense.amount
```

**Balance Update:**

```javascript
user.advanceBalance = user.advanceBalance - approvedAmount
```

**Validation Rules:**

- Only admins can approve expenses
- Expense must be in 'pending' status
- Month must not be locked
- For option 3, `adminDistance` is required
- `adminDistance` must be >= 0

**Error Responses:**

```json
{
  "success": false,
  "message": "Only admins can approve expenses"
}
```

```json
{
  "success": false,
  "message": "Expense is already approved"
}
```

```json
{
  "success": false,
  "message": "Cannot approve expense for November 2025. Month is locked."
}
```

```json
{
  "success": false,
  "message": "Admin distance is required for option 3"
}
```

---

### 2. Reject Expense

Reject a pending expense with a reason.

**Endpoint:** `POST /api/expenses/:id/reject`

**Request Body:**

```json
{
  "rejectionReason": "Variance too high. Please provide additional documentation."
}
```

**Request Body Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `rejectionReason` | string | Yes | Reason for rejection (max 500 characters) |

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Expense rejected successfully",
  "data": {
    "_id": "673456def789012345678901",
    "userId": {
      "_id": "672345abc123def456789012",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "employeeId": "EMP001"
    },
    "type": "journey",
    "description": "Client meeting travel",
    "amount": 124,
    "status": "rejected",
    "rejectionReason": "Variance too high. Please provide additional documentation.",
    "approvedBy": {
      "_id": "672345abc123def456789013",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "approvedAt": "2025-11-16T15:00:00.000Z"
  }
}
```

**Validation Rules:**

- Only admins can reject expenses
- Expense must be in 'pending' status
- Month must not be locked
- `rejectionReason` is required and max 500 characters
- User balance is NOT affected on rejection

**Error Responses:**

```json
{
  "success": false,
  "message": "Only admins can reject expenses"
}
```

```json
{
  "success": false,
  "message": "Expense is already rejected"
}
```

---

### 3. Bulk Approve Expenses

Approve multiple expenses at once with the same approved option.

**Endpoint:** `POST /api/expenses/bulk-approve`

**Request Body:**

```json
{
  "expenseIds": [
    "673456def789012345678901",
    "673456def789012345678902",
    "673456def789012345678903"
  ],
  "approvedOption": 1,
  "adminNotes": "Bulk approved - low variance expenses"
}
```

**Request Body Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `expenseIds` | array | Yes | Array of expense IDs to approve (min 1) |
| `approvedOption` | number | Yes | Must be 1, 2, or 3 |
| `adminNotes` | string | No | Admin notes (max 1000 characters) |

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Bulk approval completed. 3 approved, 0 failed.",
  "data": {
    "approved": [
      {
        "expenseId": "673456def789012345678901",
        "userId": "672345abc123def456789012",
        "approvedAmount": 124,
        "previousBalance": 10000,
        "newBalance": 9876
      },
      {
        "expenseId": "673456def789012345678902",
        "userId": "672345abc123def456789012",
        "approvedAmount": 100,
        "previousBalance": 9876,
        "newBalance": 9776
      },
      {
        "expenseId": "673456def789012345678903",
        "userId": "672345abc123def456789012",
        "approvedAmount": 150,
        "previousBalance": 9776,
        "newBalance": 9626
      }
    ],
    "failed": [],
    "totalApproved": 3,
    "totalFailed": 0,
    "totalAmount": 374
  }
}
```

**Partial Success Response:**

If some expenses fail to approve, they will be listed in the `failed` array:

```json
{
  "success": true,
  "message": "Bulk approval completed. 2 approved, 1 failed.",
  "data": {
    "approved": [
      {
        "expenseId": "673456def789012345678901",
        "userId": "672345abc123def456789012",
        "approvedAmount": 124,
        "previousBalance": 10000,
        "newBalance": 9876
      },
      {
        "expenseId": "673456def789012345678902",
        "userId": "672345abc123def456789012",
        "approvedAmount": 100,
        "previousBalance": 9876,
        "newBalance": 9776
      }
    ],
    "failed": [
      {
        "expenseId": "673456def789012345678903",
        "reason": "Month November 2025 is locked"
      }
    ],
    "totalApproved": 2,
    "totalFailed": 1,
    "totalAmount": 224
  }
}
```

**Validation Rules:**

- Only admins can bulk approve
- `expenseIds` array must contain at least 1 ID
- Only pending expenses will be processed
- Each expense is processed independently
- Failed approvals don't stop the process
- Month lock is checked for each expense
- Balance is updated for each successful approval

**Use Cases:**

- Approve all low-variance expenses (≤10%) at once
- Approve all expenses from a specific date range
- Approve all expenses of a specific type

**Error Responses:**

```json
{
  "success": false,
  "message": "Only admins can bulk approve expenses"
}
```

```json
{
  "success": false,
  "message": "Expense IDs array is required and must not be empty"
}
```

```json
{
  "success": false,
  "message": "No pending expenses found with the provided IDs"
}
```

---

## Approval Workflow

### Process Flow

```
1. Employee creates expense → Status: pending
2. Admin reviews expense
3. Admin decides:
   a. Approve → Status: approved, balance updated
   b. Reject → Status: rejected, balance unchanged
4. Audit log created
5. Employee notified (future feature)
```

### Decision Criteria

**When to use each option:**

| Option | When to Use | Example |
|--------|-------------|---------|
| Option 1 (System) | GPS tracking was accurate, low variance | Variance ≤ 5% |
| Option 2 (Manual) | User's manual entry is more accurate | GPS was offline |
| Option 3 (Admin) | Both system and manual are incorrect | Admin verifies actual distance |

**Variance Guidelines:**

- **Low (≤10%)**: Approve with Option 1 or 2
- **Medium (10-20%)**: Review and decide
- **High (>20%)**: Request clarification or reject

### Balance Management

**Initial State:**
```javascript
user.advanceBalance = 10000 // ₹10,000 advance
```

**After Approval:**
```javascript
approvedAmount = 124 // ₹124 for journey
user.advanceBalance = 10000 - 124 = 9876 // ₹9,876 remaining
```

**Balance Calculation:**
```javascript
newBalance = currentBalance - approvedAmount
```

**Negative Balance:**
- System allows negative balance
- Indicates employee owes money to company
- Should be settled before next advance

---

## Month Lock Enforcement

### Behavior

- Cannot approve/reject expenses in locked months
- Lock is checked before processing
- Clear error message with lock details

### Example

```json
{
  "success": false,
  "message": "Cannot approve expense for November 2025. Month is locked.",
  "data": {
    "lockedBy": "672345abc123def456789013",
    "lockedAt": "2025-12-01T00:00:00.000Z"
  }
}
```

---

## Audit Trail

### Actions Logged

- `expense_approved` - Single approval
- `expense_rejected` - Rejection
- `expense_bulk_approved` - Bulk approval

### Audit Metadata

```javascript
{
  action: 'expense_approved',
  performedBy: adminId,
  targetUser: userId,
  metadata: {
    expenseId,
    approvedOption,
    approvedAmount,
    adminDistance,
    adminNotes,
    previousBalance,
    newBalance
  },
  ipAddress,
  userAgent,
  timestamp
}
```

---

## Error Handling

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Validation error or business logic violation |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Not an admin |
| 404 | Not Found - Expense not found |
| 500 | Internal Server Error - Server error |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

---

## Usage Examples

### JavaScript (Axios)

```javascript
const axios = require('axios');

const API_URL = 'http://72.61.227.176:5000/api';
const adminToken = 'your_admin_access_token';

// Approve expense with Option 1 (system distance)
const approveExpense = async (expenseId) => {
  try {
    const response = await axios.post(
      `${API_URL}/expenses/${expenseId}/approve`,
      {
        approvedOption: 1,
        adminNotes: 'Approved with system distance'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log('Expense approved:', response.data);
    console.log('New balance:', response.data.data.userBalance.current);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Approve with Option 3 (admin override)
const approveWithOverride = async (expenseId) => {
  try {
    const response = await axios.post(
      `${API_URL}/expenses/${expenseId}/approve`,
      {
        approvedOption: 3,
        adminDistance: 17.5,
        adminNotes: 'Verified actual distance with Google Maps'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log('Expense approved:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Reject expense
const rejectExpense = async (expenseId) => {
  try {
    const response = await axios.post(
      `${API_URL}/expenses/${expenseId}/reject`,
      {
        rejectionReason: 'Variance too high. Please provide additional documentation.'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log('Expense rejected:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Bulk approve expenses
const bulkApprove = async (expenseIds) => {
  try {
    const response = await axios.post(
      `${API_URL}/expenses/bulk-approve`,
      {
        expenseIds,
        approvedOption: 1,
        adminNotes: 'Bulk approved - low variance expenses'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log('Bulk approval results:', response.data);
    console.log(`Approved: ${response.data.data.totalApproved}`);
    console.log(`Failed: ${response.data.data.totalFailed}`);
    console.log(`Total amount: ₹${response.data.data.totalAmount}`);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};
```

### cURL

```bash
# Approve expense with Option 1
curl -X POST http://72.61.227.176:5000/api/expenses/673456def789012345678901/approve \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approvedOption": 1,
    "adminNotes": "Approved with system distance"
  }'

# Approve with Option 3 (admin override)
curl -X POST http://72.61.227.176:5000/api/expenses/673456def789012345678901/approve \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approvedOption": 3,
    "adminDistance": 17.5,
    "adminNotes": "Verified actual distance"
  }'

# Reject expense
curl -X POST http://72.61.227.176:5000/api/expenses/673456def789012345678901/reject \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rejectionReason": "Variance too high"
  }'

# Bulk approve
curl -X POST http://72.61.227.176:5000/api/expenses/bulk-approve \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "expenseIds": [
      "673456def789012345678901",
      "673456def789012345678902",
      "673456def789012345678903"
    ],
    "approvedOption": 1,
    "adminNotes": "Bulk approved"
  }'
```

---

## Best Practices

1. **Review variance before approval**: Check variance percentage and category
2. **Use appropriate option**: Choose the most accurate distance option
3. **Add admin notes**: Document your decision for audit trail
4. **Bulk approve wisely**: Only bulk approve low-variance expenses
5. **Check month lock**: Verify month is not locked before processing
6. **Monitor balances**: Keep track of user advance balances
7. **Provide clear rejection reasons**: Help employees understand why expense was rejected

---

## Troubleshooting

### Issue: Cannot approve expense

**Possible causes:**
- Not logged in as admin
- Expense is already approved/rejected
- Month is locked
- Missing required fields (e.g., adminDistance for option 3)

**Solution:** Check error message for specific cause

### Issue: Bulk approval partially fails

**Possible causes:**
- Some expenses in locked months
- Some expenses already processed
- Invalid expense IDs

**Solution:** Check the `failed` array in response for details

### Issue: Balance not updating

**Possible causes:**
- User not found
- Database connection issue
- Transaction failed

**Solution:** Check server logs and verify user exists

---

## Related APIs

- [Expense API](./API_EXPENSES.md) - Expense CRUD operations
- [Authentication API](./API_AUTH.md) - User authentication
- [Employee API](./API_EMPLOYEES.md) - Employee management

---

**Last Updated:** 2025-11-16
**API Version:** 1.0.0

