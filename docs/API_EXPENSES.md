# Expense Management API Documentation

## Overview

The Expense Management API provides comprehensive CRUD operations for managing employee expenses, including journey-based and general expenses (food, accessories, other). It supports advanced filtering, variance calculation, and multi-file attachments.

## Base URL

```
http://72.61.227.176:5000/api/expenses
```

## Authentication

All endpoints require JWT authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Endpoints

### 1. Create Expense

Create a new expense (journey or non-journey type).

**Endpoint:** `POST /api/expenses`

**Request Body:**

```json
{
  "type": "journey",
  "date": "2025-11-16T10:00:00Z",
  "description": "Client meeting travel",
  "amount": 124,
  "journeyId": "673123abc456def789012345",
  "startCoordinates": {
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "endCoordinates": {
    "latitude": 28.7041,
    "longitude": 77.1025
  },
  "startAddress": "Connaught Place, New Delhi",
  "endAddress": "Rajouri Garden, New Delhi",
  "systemDistance": 15.5,
  "manualDistance": 18.0,
  "gpsOffline": false,
  "distanceRate": 8,
  "attachments": [
    {
      "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt.jpg",
      "filename": "receipt.jpg",
      "fileType": "image/jpeg",
      "fileSize": 102400
    }
  ]
}
```

**Non-Journey Expense Example:**

```json
{
  "type": "food",
  "date": "2025-11-16T12:00:00Z",
  "description": "Team lunch",
  "amount": 500,
  "attachments": [
    {
      "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/bill.jpg",
      "filename": "bill.jpg",
      "fileType": "image/jpeg",
      "fileSize": 204800
    }
  ]
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "_id": "673456def789012345678901",
    "userId": {
      "_id": "672345abc123def456789012",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "employeeId": "EMP001"
    },
    "type": "journey",
    "date": "2025-11-16T10:00:00.000Z",
    "description": "Client meeting travel",
    "amount": 124,
    "journeyId": "673123abc456def789012345",
    "startCoordinates": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "endCoordinates": {
      "latitude": 28.7041,
      "longitude": 77.1025
    },
    "startAddress": "Connaught Place, New Delhi",
    "endAddress": "Rajouri Garden, New Delhi",
    "systemDistance": 15.5,
    "manualDistance": 18.0,
    "gpsOffline": false,
    "distanceRate": 8,
    "status": "pending",
    "attachments": [
      {
        "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt.jpg",
        "filename": "receipt.jpg",
        "fileType": "image/jpeg",
        "fileSize": 102400,
        "uploadedAt": "2025-11-16T10:05:00.000Z"
      }
    ],
    "variancePercentage": 16.13,
    "varianceCategory": "medium",
    "createdAt": "2025-11-16T10:05:00.000Z",
    "updatedAt": "2025-11-16T10:05:00.000Z"
  }
}
```

**Validation Rules:**

- `type`: Required. Must be one of: `journey`, `food`, `accessories`, `other`
- `description`: Required. Max 500 characters
- `amount`: Required. Must be >= 0
- `date`: Optional. Defaults to current date
- Journey-specific fields (`journeyId`, `startCoordinates`, `endCoordinates`, etc.) are only allowed when `type` is `journey`
- Cannot create expense for locked months

**Error Responses:**

```json
{
  "success": false,
  "message": "Cannot create expense for November 2025. Month is locked.",
  "data": {
    "lockedBy": "672345abc123def456789012",
    "lockedAt": "2025-12-01T00:00:00.000Z"
  }
}
```

```json
{
  "success": false,
  "message": "An expense already exists for this journey",
  "data": {
    "expenseId": "673456def789012345678901"
  }
}
```

---

### 2. Get All Expenses

Retrieve expenses with advanced filtering, pagination, and statistics.

**Endpoint:** `GET /api/expenses`

**Query Parameters:**

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `page` | number | Page number | 1 |
| `limit` | number | Items per page (max 100) | 10 |
| `userId` | string | Filter by user ID (admin only) | - |
| `type` | string | Filter by type: `journey`, `food`, `accessories`, `other` | - |
| `status` | string | Filter by status: `pending`, `approved`, `rejected` | - |
| `dateFrom` | date | Start date (ISO 8601) | - |
| `dateTo` | date | End date (ISO 8601) | - |
| `varianceMin` | number | Minimum variance percentage | - |
| `varianceMax` | number | Maximum variance percentage | - |
| `sortBy` | string | Sort field: `date`, `amount`, `variance`, `createdAt` | `date` |
| `sortOrder` | string | Sort order: `asc`, `desc` | `desc` |

**Example Request:**

```
GET /api/expenses?status=pending&dateFrom=2025-11-01&varianceMin=10&varianceMax=20&page=1&limit=20
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "_id": "673456def789012345678901",
        "userId": {
          "_id": "672345abc123def456789012",
          "name": "John Doe",
          "email": "john.doe@example.com",
          "employeeId": "EMP001"
        },
        "type": "journey",
        "date": "2025-11-16T10:00:00.000Z",
        "description": "Client meeting travel",
        "amount": 124,
        "systemDistance": 15.5,
        "manualDistance": 18.0,
        "status": "pending",
        "variancePercentage": 16.13,
        "varianceCategory": "medium",
        "createdAt": "2025-11-16T10:05:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    },
    "stats": {
      "totalAmount": 12500,
      "totalExpenses": 45,
      "pendingCount": 15,
      "approvedCount": 25,
      "rejectedCount": 5
    }
  }
}
```

**Notes:**

- Non-admin users can only see their own expenses
- Admin users can see all expenses and filter by `userId`
- Variance filtering is applied post-query (only for journey expenses)
- Statistics are calculated based on the filtered query

---

### 3. Get Expense by ID

Retrieve a single expense with full details.

**Endpoint:** `GET /api/expenses/:id`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "_id": "673456def789012345678901",
    "userId": {
      "_id": "672345abc123def456789012",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "employeeId": "EMP001",
      "role": "employee"
    },
    "journeyId": {
      "_id": "673123abc456def789012345",
      "startAddress": "Connaught Place, New Delhi",
      "endAddress": "Rajouri Garden, New Delhi",
      "calculatedDistance": 15.5,
      "status": "completed"
    },
    "type": "journey",
    "date": "2025-11-16T10:00:00.000Z",
    "description": "Client meeting travel",
    "amount": 124,
    "startCoordinates": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "endCoordinates": {
      "latitude": 28.7041,
      "longitude": 77.1025
    },
    "startAddress": "Connaught Place, New Delhi",
    "endAddress": "Rajouri Garden, New Delhi",
    "systemDistance": 15.5,
    "manualDistance": 18.0,
    "gpsOffline": false,
    "distanceRate": 8,
    "status": "pending",
    "attachments": [
      {
        "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt.jpg",
        "filename": "receipt.jpg",
        "fileType": "image/jpeg",
        "fileSize": 102400,
        "uploadedAt": "2025-11-16T10:05:00.000Z"
      }
    ],
    "variancePercentage": 16.13,
    "varianceCategory": "medium",
    "createdAt": "2025-11-16T10:05:00.000Z",
    "updatedAt": "2025-11-16T10:05:00.000Z"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Expense not found"
}
```

```json
{
  "success": false,
  "message": "You do not have permission to view this expense"
}
```

---

### 4. Update Expense

Update an existing expense (before approval only).

**Endpoint:** `PUT /api/expenses/:id`

**Request Body:**

```json
{
  "type": "food",
  "date": "2025-11-24T10:30:00.000Z",
  "description": "Updated: Client meeting travel",
  "amount": 150,
  "manualDistance": 17.0,
  "attachments": [
    {
      "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt.jpg",
      "filename": "receipt.jpg",
      "fileType": "image/jpeg",
      "fileSize": 102400
    },
    {
      "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt2.pdf",
      "filename": "receipt2.pdf",
      "fileType": "application/pdf",
      "fileSize": 204800
    }
  ]
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Expense updated successfully",
  "data": {
    "_id": "673456def789012345678901",
    "userId": {
      "_id": "672345abc123def456789012",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "employeeId": "EMP001"
    },
    "type": "journey",
    "description": "Updated: Client meeting travel",
    "amount": 150,
    "manualDistance": 17.0,
    "status": "pending",
    "attachments": [
      {
        "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt.jpg",
        "filename": "receipt.jpg",
        "fileType": "image/jpeg",
        "fileSize": 102400
      },
      {
        "url": "https://res.cloudinary.com/fieldx/image/upload/v1234567890/receipt2.pdf",
        "filename": "receipt2.pdf",
        "fileType": "application/pdf",
        "fileSize": 204800
      }
    ],
    "updatedAt": "2025-11-16T11:00:00.000Z"
  }
}
```

**Validation Rules:**

- All fields are optional
- `type`: Must be one of: 'journey', 'food', 'accessories', 'other' (NEW)
- `date`: Valid date string or Date object (NEW)
- `description`: Max 500 characters
- `amount`: Must be >= 0
- `manualDistance`: Only allowed for journey expenses, must be >= 0
- Can only update pending expenses
- Cannot update expenses in locked months

**Note:** The `type` and `date` fields were added in the latest update to support expense editing in the mobile app.

**Error Responses:**

```json
{
  "success": false,
  "message": "Cannot update approved expense. Only pending expenses can be updated."
}
```

```json
{
  "success": false,
  "message": "Cannot update expense for November 2025. Month is locked."
}
```

---

### 5. Delete Expense

Delete an expense (before approval only).

**Endpoint:** `DELETE /api/expenses/:id`

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

**Validation Rules:**

- Cannot delete approved expenses
- Cannot delete expenses in locked months
- Only owner or admin can delete

**Error Responses:**

```json
{
  "success": false,
  "message": "Cannot delete approved expense"
}
```

```json
{
  "success": false,
  "message": "Cannot delete expense for November 2025. Month is locked."
}
```

---

## Data Models

### Expense Object

```typescript
{
  _id: ObjectId,
  userId: ObjectId | User,
  type: 'journey' | 'food' | 'accessories' | 'other',
  date: Date,
  description: string,
  amount: number,

  // Journey-specific fields
  journeyId?: ObjectId | Journey,
  startCoordinates?: { latitude: number, longitude: number },
  endCoordinates?: { latitude: number, longitude: number },
  startAddress?: string,
  endAddress?: string,
  systemDistance?: number,
  manualDistance?: number,
  adminDistance?: number,
  gpsOffline?: boolean,
  distanceRate?: number,

  // Attachments
  attachments: Array<{
    url: string,
    filename: string,
    fileType: string,
    fileSize: number,
    uploadedAt: Date
  }>,

  // Approval workflow
  status: 'pending' | 'approved' | 'rejected',
  approvedOption?: 1 | 2 | 3,
  approvedAmount?: number,
  approvedBy?: ObjectId | User,
  approvedAt?: Date,
  adminNotes?: string,
  rejectionReason?: string,

  // Virtual properties
  variancePercentage: number,
  varianceCategory: 'low' | 'medium' | 'high',
  approvedDistance: number | null,

  // Timestamps
  createdAt: Date,
  updatedAt: Date
}
```

---

## Variance Calculation

### Formula

```
variance = |manualDistance - systemDistance| / systemDistance × 100
```

### Categories

- **Low**: variance ≤ 10%
- **Medium**: 10% < variance ≤ 20%
- **High**: variance > 20%

### Examples

| System Distance | Manual Distance | Variance | Category |
|----------------|-----------------|----------|----------|
| 100 km | 105 km | 5% | Low |
| 100 km | 115 km | 15% | Medium |
| 100 km | 125 km | 25% | High |
| 15.5 km | 18.0 km | 16.13% | Medium |

---

## Error Handling

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Validation error or business logic violation |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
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
const token = 'your_access_token';

// Create journey expense
const createExpense = async () => {
  try {
    const response = await axios.post(
      `${API_URL}/expenses`,
      {
        type: 'journey',
        description: 'Client meeting travel',
        amount: 124,
        systemDistance: 15.5,
        manualDistance: 18.0,
        distanceRate: 8
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    console.log('Expense created:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Get expenses with filters
const getExpenses = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/expenses`,
      {
        params: {
          status: 'pending',
          dateFrom: '2025-11-01',
          varianceMin: 10,
          varianceMax: 20,
          page: 1,
          limit: 20
        },
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    console.log('Expenses:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Update expense
const updateExpense = async (expenseId) => {
  try {
    const response = await axios.put(
      `${API_URL}/expenses/${expenseId}`,
      {
        type: 'food',
        date: new Date('2025-11-24'),
        description: 'Updated description',
        amount: 150,
        manualDistance: 17.0
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    console.log('Expense updated:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};
```

### cURL

```bash
# Create expense
curl -X POST http://72.61.227.176:5000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "journey",
    "description": "Client meeting travel",
    "amount": 124,
    "systemDistance": 15.5,
    "manualDistance": 18.0,
    "distanceRate": 8
  }'

# Get expenses with filters
curl -X GET "http://72.61.227.176:5000/api/expenses?status=pending&varianceMin=10&varianceMax=20" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update expense
curl -X PUT http://72.61.227.176:5000/api/expenses/673456def789012345678901 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "food",
    "date": "2025-11-24T10:30:00.000Z",
    "description": "Updated description",
    "amount": 150,
    "manualDistance": 17.0
  }'

# Delete expense
curl -X DELETE http://72.61.227.176:5000/api/expenses/673456def789012345678901 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Best Practices

1. **Always include attachments**: Upload proof documents for all expenses
2. **Accurate manual distance**: Enter manual distance carefully for journey expenses
3. **Update before approval**: Make all necessary changes before expense is approved
4. **Check month lock**: Verify month is not locked before creating/updating expenses
5. **Use filters effectively**: Leverage advanced filtering for better expense management
6. **Monitor variance**: Keep variance low (≤10%) for faster bulk approval

---

## Troubleshooting

### Issue: Cannot create expense

**Possible causes:**
- Month is locked
- Journey already has an expense
- Invalid journey ID
- Missing required fields

**Solution:** Check error message for specific cause and resolve accordingly

### Issue: Cannot update expense

**Possible causes:**
- Expense is already approved/rejected
- Month is locked
- Insufficient permissions

**Solution:** Only pending expenses in unlocked months can be updated

### Issue: Variance not calculated

**Possible causes:**
- Not a journey expense
- System distance is 0
- Missing manual distance

**Solution:** Variance is only calculated for journey expenses with valid distances

---

## Related APIs

- [Authentication API](./API_AUTH.md) - User authentication and token management
- [Journey API](./API_JOURNEYS.md) - Journey tracking and distance calculation
- [Upload API](./API_UPLOADS.md) - File upload to Cloudinary
- [Approval API](./API_APPROVALS.md) - Expense approval workflow

---

## Changelog

### 2025-11-24
- Added `type` and `date` fields to expense update endpoint
- Updated documentation with new fields in request examples
- Added mobile app expense editing support

### 2025-11-16
- Initial API documentation

---

**Last Updated:** 2025-11-24
**API Version:** 1.0.0

