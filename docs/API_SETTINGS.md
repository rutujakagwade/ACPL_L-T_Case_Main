# Settings API Documentation

**Version:** 2.0.0
**Base URL:** `/api/settings`
**Authentication:** Required (Admin/Super Admin only)

---

## Overview

The Settings API provides endpoints for managing system-wide configuration settings such as rate per kilometer and cost per machine visit. These settings are used throughout the application for calculations and business logic.

---

## Endpoints

### 1. Get All Settings

**GET** `/api/settings`

Get all system settings.

#### Request

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:** None

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "673c1234567890abcdef1234",
      "key": "RATE_PER_KM",
      "value": 8,
      "description": "Rate per kilometer for petrol expense calculation",
      "type": "number",
      "category": "rates",
      "updatedBy": {
        "_id": "673c1234567890abcdef5678",
        "name": "Admin User",
        "email": "admin@fieldx.com"
      },
      "updatedAt": "2024-11-24T10:00:00.000Z",
      "createdAt": "2024-11-24T09:00:00.000Z"
    },
    {
      "_id": "673c1234567890abcdef5678",
      "key": "COST_PER_MACHINE_VISIT",
      "value": 100,
      "description": "Cost per machine for machine visits during journey",
      "type": "number",
      "category": "rates",
      "updatedBy": {
        "_id": "673c1234567890abcdef5678",
        "name": "Admin User",
        "email": "admin@fieldx.com"
      },
      "updatedAt": "2024-11-24T10:00:00.000Z",
      "createdAt": "2024-11-24T09:00:00.000Z"
    }
  ]
}
```

**Error (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

**Error (403 Forbidden):**
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

---

### 2. Get Setting by Key

**GET** `/api/settings/:key`

Get a specific setting by its key.

#### Request

**Headers:**
```
Authorization: Bearer <access_token>
```

**URL Parameters:**
- `key` (string, required) - Setting key (e.g., "RATE_PER_KM")

**Example:**
```
GET /api/settings/RATE_PER_KM
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "673c1234567890abcdef1234",
    "key": "RATE_PER_KM",
    "value": 8,
    "description": "Rate per kilometer for petrol expense calculation",
    "type": "number",
    "category": "rates",
    "updatedBy": {
      "_id": "673c1234567890abcdef5678",
      "name": "Admin User",
      "email": "admin@fieldx.com"
    },
    "updatedAt": "2024-11-24T10:00:00.000Z",
    "createdAt": "2024-11-24T09:00:00.000Z"
  }
}
```

**Error (404 Not Found):**
```json
{
  "success": false,
  "message": "Setting not found"
}
```

---

### 3. Update Setting

**PUT** `/api/settings/:key`

Update a setting value.

#### Request

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

**URL Parameters:**
- `key` (string, required) - Setting key to update

**Body:**
```json
{
  "value": 10
}
```

**Example:**
```
PUT /api/settings/RATE_PER_KM
{
  "value": 10
}
```

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "message": "Setting updated successfully",
  "data": {
    "_id": "673c1234567890abcdef1234",
    "key": "RATE_PER_KM",
    "value": 10,
    "description": "Rate per kilometer for petrol expense calculation",
    "type": "number",
    "category": "rates",
    "updatedBy": {
      "_id": "673c1234567890abcdef5678",
      "name": "Admin User",
      "email": "admin@fieldx.com"
    },
    "updatedAt": "2024-11-24T11:00:00.000Z",
    "createdAt": "2024-11-24T09:00:00.000Z"
  }
}
```

**Error (400 Bad Request):**
```json
{
  "success": false,
  "message": "Value is required"
}
```

**Error (404 Not Found):**
```json
{
  "success": false,
  "message": "Setting not found"
}
```

---

### 4. Initialize Settings

**POST** `/api/settings/initialize`

Initialize default settings. This endpoint creates default settings if they don't exist.

#### Request

**Headers:**
```
Authorization: Bearer <access_token>
```

**Body:** None

#### Response

**Success (200 OK):**
```json
{
  "success": true,
  "message": "Settings initialized successfully",
  "data": {
    "created": 2,
    "settings": [
      {
        "key": "RATE_PER_KM",
        "value": 8,
        "description": "Rate per kilometer for petrol expense calculation"
      },
      {
        "key": "COST_PER_MACHINE_VISIT",
        "value": 100,
        "description": "Cost per machine for machine visits during journey"
      }
    ]
  }
}
```

**Success (200 OK - Already Initialized):**
```json
{
  "success": true,
  "message": "Settings already initialized",
  "data": {
    "created": 0,
    "settings": []
  }
}
```

---

## Available Settings

### RATE_PER_KM

- **Key:** `RATE_PER_KM`
- **Type:** Number
- **Category:** rates
- **Default Value:** 8
- **Description:** Rate per kilometer for petrol expense calculation
- **Usage:** Used in report generation to calculate petrol expenses (Total KM × Rate per KM)
- **Validation:** Must be a positive number

### COST_PER_MACHINE_VISIT

- **Key:** `COST_PER_MACHINE_VISIT`
- **Type:** Number
- **Category:** rates
- **Default Value:** 100
- **Description:** Cost per machine for machine visits during journey
- **Usage:** Used in journey creation to calculate machine visit cost (Number of Machines × Cost per Machine Visit)
- **Validation:** Must be a positive number

---

## Model Schema

```javascript
{
  key: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  value: {
    type: Schema.Types.Mixed,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['string', 'number', 'boolean', 'object'],
    default: 'string'
  },
  category: {
    type: String,
    enum: ['general', 'rates', 'limits', 'features'],
    default: 'general'
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## Static Methods

### getRatePerKm()

Get the current rate per kilometer setting.

**Usage:**
```javascript
const Settings = require('../models/Settings');
const ratePerKm = await Settings.getRatePerKm();
// Returns: 8 (or configured value)
```

**Returns:** Number (default: 8)

### getCostPerMachineVisit()

Get the current cost per machine visit setting.

**Usage:**
```javascript
const Settings = require('../models/Settings');
const costPerMachine = await Settings.getCostPerMachineVisit();
// Returns: 100 (or configured value)
```

**Returns:** Number (default: 100)

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Setting doesn't exist |
| 500 | Internal Server Error |

---

## Usage Examples

### Get All Settings

```javascript
const response = await fetch('http://72.61.227.176:5000/api/settings', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
const data = await response.json();
console.log(data.data); // Array of settings
```

### Update Rate per KM

```javascript
const response = await fetch('http://72.61.227.176:5000/api/settings/RATE_PER_KM', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ value: 10 })
});
const data = await response.json();
console.log(data.data.value); // 10
```

### Initialize Settings

```javascript
const response = await fetch('http://72.61.227.176:5000/api/settings/initialize', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
const data = await response.json();
console.log(data.message); // "Settings initialized successfully"
```

---

## Notes

- All endpoints require authentication
- Only Admin and Super Admin roles can access these endpoints
- Settings are cached in memory for performance
- Changes to settings are immediately reflected in calculations
- Audit trail is maintained for all setting changes
- Settings are initialized automatically on first server start via seed script

---

**Related Documentation:**
- [API Endpoints Summary](../API_ENDPOINTS_SUMMARY.md)
- [Journey API](./API_JOURNEYS.md)
- [Expense API](./API_EXPENSES.md)
- [Report API](./API_REPORTS.md)
- [Admin Guide](../ADMIN_GUIDE.md)

