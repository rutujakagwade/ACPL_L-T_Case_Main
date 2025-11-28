# Dashboard API Documentation

**Version:** 1.0  
**Base URL:** `http://72.61.227.176:5000/api`  
**Authentication:** Required (JWT Bearer Token)

---

## Table of Contents

1. [Overview](#overview)
2. [Endpoints](#endpoints)
   - [Get Admin Dashboard](#1-get-admin-dashboard)
   - [Get User Dashboard](#2-get-user-dashboard)
   - [Get Monthly Summary](#3-get-monthly-summary)
3. [Data Models](#data-models)
4. [Error Handling](#error-handling)
5. [Usage Examples](#usage-examples)
6. [Testing](#testing)

---

## Overview

The Dashboard API provides comprehensive statistics and reports for both administrators and users. It uses MongoDB aggregation pipelines to efficiently calculate metrics, trends, and breakdowns.

### Key Features

- ✅ Admin dashboard with pending approvals, top spenders, and low balance alerts
- ✅ User dashboard with balance, expenses, and 30-day trends
- ✅ Monthly summary with category breakdown and approval rates
- ✅ Chart-ready data formatting for frontend visualization
- ✅ Real-time aggregation queries
- ✅ Role-based access control

### Business Metrics

**Admin Dashboard:**
- Pending approvals count
- This month's total approved expenses
- Top 5 spenders (current month)
- Low balance employees (balance < 0)
- Total active employees and journeys

**User Dashboard:**
- Current advance balance
- Pending expenses (count and amount)
- Approved expenses this month
- 30-day expense trend
- Expense breakdown by type

**Monthly Summary:**
- Total expenses by status
- Category-wise breakdown
- Approval rate percentage
- Chart data for visualization

---

## Endpoints

### 1. Get Admin Dashboard

Retrieve comprehensive admin dashboard statistics.

**Endpoint:** `GET /api/dashboard/admin`  
**Access:** Admin only  
**Authentication:** Required

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Admin dashboard data retrieved successfully",
  "data": {
    "overview": {
      "pendingApprovals": 15,
      "thisMonthTotal": 125000,
      "totalEmployees": 50,
      "activeJourneys": 8
    },
    "topSpenders": [
      {
        "userId": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@fieldx.com",
        "employeeId": "EMP001",
        "totalExpenses": 25000,
        "expenseCount": 12
      },
      {
        "userId": "507f1f77bcf86cd799439012",
        "name": "Jane Smith",
        "email": "jane@fieldx.com",
        "employeeId": "EMP002",
        "totalExpenses": 22000,
        "expenseCount": 10
      }
    ],
    "lowBalanceEmployees": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Bob Johnson",
        "email": "bob@fieldx.com",
        "employeeId": "EMP003",
        "advanceBalance": -5000
      }
    ],
    "monthStats": {
      "totalExpenses": 125000,
      "pendingExpenses": 15,
      "approvedExpenses": 45,
      "rejectedExpenses": 3
    }
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `overview.pendingApprovals` | Number | Count of pending expense approvals |
| `overview.thisMonthTotal` | Number | Total approved expenses this month |
| `overview.totalEmployees` | Number | Total active employees |
| `overview.activeJourneys` | Number | Currently active journeys |
| `topSpenders` | Array | Top 5 spenders for current month |
| `lowBalanceEmployees` | Array | Employees with negative balance (up to 10) |
| `monthStats` | Object | Current month's expense statistics |

#### Error Responses

**403 Forbidden** - Non-admin user
```json
{
  "success": false,
  "message": "Admin access required"
}
```

---

### 2. Get User Dashboard

Retrieve user-specific dashboard statistics with trends and breakdowns.

**Endpoint:** `GET /api/dashboard/user/:id`  
**Access:** Admin and user (own data only)  
**Authentication:** Required

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | String (ObjectId) | Yes | User ID |

#### Example Request

```
GET /api/dashboard/user/507f1f77bcf86cd799439011
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "User dashboard data retrieved successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@fieldx.com",
      "employeeId": "EMP001",
      "currentBalance": 3500
    },
    "summary": {
      "currentBalance": 3500,
      "pendingExpenses": {
        "count": 3,
        "totalAmount": 2500
      },
      "approvedThisMonth": {
        "count": 8,
        "totalAmount": 12000
      }
    },
    "trendData": {
      "labels": [
        "2025-11-01",
        "2025-11-05",
        "2025-11-10",
        "2025-11-15"
      ],
      "datasets": [
        {
          "label": "Daily Expenses",
          "data": [1200, 800, 1500, 2000]
        }
      ]
    },
    "expenseBreakdown": [
      {
        "_id": "journey",
        "count": 5,
        "totalAmount": 8000
      },
      {
        "_id": "food",
        "count": 3,
        "totalAmount": 4000
      }
    ]
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `user` | Object | User information |
| `summary.currentBalance` | Number | Current advance balance |
| `summary.pendingExpenses` | Object | Pending expenses count and amount |
| `summary.approvedThisMonth` | Object | Approved expenses this month |
| `trendData` | Object | Chart-ready 30-day trend data |
| `expenseBreakdown` | Array | Expenses grouped by type |

#### Error Responses

**404 Not Found** - User not found
```json
{
  "success": false,
  "message": "User not found"
}
```

**403 Forbidden** - User trying to access another user's dashboard
```json
{
  "success": false,
  "message": "You do not have permission to view this dashboard"
}
```

---

### 3. Get Monthly Summary

Retrieve detailed monthly summary for a user with category breakdown and approval rates.

**Endpoint:** `GET /api/dashboard/monthly/:userId/:year/:month`  
**Access:** Admin and user (own data only)  
**Authentication:** Required

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | String (ObjectId) | Yes | User ID |
| `year` | Number | Yes | Year (2020-2100) |
| `month` | Number | Yes | Month (1-12) |

#### Example Request

```
GET /api/dashboard/monthly/507f1f77bcf86cd799439011/2025/11
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Monthly summary retrieved successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "employeeId": "EMP001"
    },
    "period": {
      "year": 2025,
      "month": 11,
      "monthName": "November"
    },
    "summary": {
      "totalExpenses": 15,
      "approvedExpenses": 12,
      "pendingExpenses": 2,
      "rejectedExpenses": 1,
      "totalApprovedAmount": 18000,
      "totalPendingAmount": 2500,
      "approvalRate": 80.00
    },
    "categoryBreakdown": [
      {
        "_id": "journey",
        "count": 7,
        "totalAmount": 10000
      },
      {
        "_id": "food",
        "count": 3,
        "totalAmount": 5000
      },
      {
        "_id": "accommodation",
        "count": 2,
        "totalAmount": 3000
      }
    ],
    "categoryChartData": {
      "labels": ["journey", "food", "accommodation"],
      "datasets": [
        {
          "label": "Expenses by Category",
          "data": [10000, 5000, 3000]
        }
      ]
    },
    "expensesByStatus": [
      {
        "_id": "approved",
        "count": 12,
        "totalAmount": 18000
      },
      {
        "_id": "pending",
        "count": 2,
        "totalAmount": 2500
      },
      {
        "_id": "rejected",
        "count": 1,
        "totalAmount": 1000
      }
    ]
  }
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `user` | Object | User information |
| `period` | Object | Year, month number, and month name |
| `summary.totalExpenses` | Number | Total expense count for the month |
| `summary.approvalRate` | Number | Approval rate percentage |
| `categoryBreakdown` | Array | Expenses grouped by category |
| `categoryChartData` | Object | Chart-ready category data |
| `expensesByStatus` | Array | Expenses grouped by status |

#### Error Responses

**400 Bad Request** - Invalid month or year
```json
{
  "success": false,
  "message": "Invalid year or month"
}
```

**404 Not Found** - User not found
```json
{
  "success": false,
  "message": "User not found"
}
```

---

## Data Models

### Admin Dashboard Response

```javascript
{
  overview: {
    pendingApprovals: Number,
    thisMonthTotal: Number,
    totalEmployees: Number,
    activeJourneys: Number
  },
  topSpenders: [
    {
      userId: ObjectId,
      name: String,
      email: String,
      employeeId: String,
      totalExpenses: Number,
      expenseCount: Number
    }
  ],
  lowBalanceEmployees: [
    {
      _id: ObjectId,
      name: String,
      email: String,
      employeeId: String,
      advanceBalance: Number
    }
  ],
  monthStats: {
    totalExpenses: Number,
    pendingExpenses: Number,
    approvedExpenses: Number,
    rejectedExpenses: Number
  }
}
```

### User Dashboard Response

```javascript
{
  user: {
    id: ObjectId,
    name: String,
    email: String,
    employeeId: String,
    currentBalance: Number
  },
  summary: {
    currentBalance: Number,
    pendingExpenses: {
      count: Number,
      totalAmount: Number
    },
    approvedThisMonth: {
      count: Number,
      totalAmount: Number
    }
  },
  trendData: {
    labels: [String], // ISO date strings
    datasets: [
      {
        label: String,
        data: [Number] // Daily amounts
      }
    ]
  },
  expenseBreakdown: [
    {
      _id: String, // Expense type
      count: Number,
      totalAmount: Number
    }
  ]
}
```

### Aggregation Queries

**Top Spenders Query:**
```javascript
await Expense.aggregate([
  {
    $match: {
      status: 'approved',
      date: { $gte: monthStart, $lte: monthEnd }
    }
  },
  {
    $group: {
      _id: '$userId',
      totalExpenses: { $sum: '$approvedAmount' },
      expenseCount: { $sum: 1 }
    }
  },
  {
    $sort: { totalExpenses: -1 }
  },
  {
    $limit: 5
  },
  {
    $lookup: {
      from: 'users',
      localField: '_id',
      foreignField: '_id',
      as: 'user'
    }
  }
]);
```

**30-Day Trend Query:**
```javascript
await Expense.aggregate([
  {
    $match: {
      userId: ObjectId(userId),
      status: 'approved',
      date: { $gte: last30Days }
    }
  },
  {
    $group: {
      _id: {
        year: { $year: '$date' },
        month: { $month: '$date' },
        day: { $dayOfMonth: '$date' }
      },
      totalAmount: { $sum: '$approvedAmount' },
      count: { $sum: 1 }
    }
  },
  {
    $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
  }
]);
```

---

## Error Handling

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request (invalid parameters) |
| 401 | Unauthorized (no token or invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (user doesn't exist) |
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

// Get admin dashboard
const getAdminDashboard = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/dashboard/admin`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('Overview:', response.data.data.overview);
    console.log('Top Spenders:', response.data.data.topSpenders);
    console.log('Low Balance:', response.data.data.lowBalanceEmployees);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Get user dashboard
const getUserDashboard = async (userId) => {
  try {
    const response = await axios.get(
      `${API_URL}/dashboard/user/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('Balance:', response.data.data.summary.currentBalance);
    console.log('Trend:', response.data.data.trendData);
    console.log('Breakdown:', response.data.data.expenseBreakdown);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};

// Get monthly summary
const getMonthlySummary = async (userId, year, month) => {
  try {
    const response = await axios.get(
      `${API_URL}/dashboard/monthly/${userId}/${year}/${month}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('Summary:', response.data.data.summary);
    console.log('Categories:', response.data.data.categoryBreakdown);
    console.log('Approval Rate:', response.data.data.summary.approvalRate + '%');
  } catch (error) {
    console.error('Error:', error.response.data);
  }
};
```

### cURL

```bash
# Get admin dashboard
curl -X GET http://72.61.227.176:5000/api/dashboard/admin \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get user dashboard
curl -X GET http://72.61.227.176:5000/api/dashboard/user/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get monthly summary
curl -X GET http://72.61.227.176:5000/api/dashboard/monthly/507f1f77bcf86cd799439011/2025/11 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### React Integration Example

```javascript
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Line, Pie } from 'react-chartjs-2';

const UserDashboard = ({ userId, token }) => {
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await axios.get(
          `http://72.61.227.176:5000/api/dashboard/user/${userId}`,
          {
            headers: { 'Authorization': `Bearer ${token}` }
          }
        );
        setDashboardData(response.data.data);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      }
    };

    fetchDashboard();
  }, [userId, token]);

  if (!dashboardData) return <div>Loading...</div>;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="summary">
        <h2>Current Balance: ₹{dashboardData.summary.currentBalance}</h2>
        <p>Pending: {dashboardData.summary.pendingExpenses.count} expenses</p>
        <p>Approved This Month: ₹{dashboardData.summary.approvedThisMonth.totalAmount}</p>
      </div>

      <div className="trend-chart">
        <h3>30-Day Trend</h3>
        <Line data={dashboardData.trendData} />
      </div>

      <div className="breakdown">
        <h3>Expense Breakdown</h3>
        <ul>
          {dashboardData.expenseBreakdown.map(item => (
            <li key={item._id}>
              {item._id}: ₹{item.totalAmount} ({item.count} expenses)
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default UserDashboard;
```

---

## Testing

### Running Tests

```bash
# Make sure MongoDB is running and server is started
node packages/server/scripts/testDashboard.js
```

### Test Coverage

The test script (`testDashboard.js`) includes:

1. ✅ Admin login
2. ✅ User login
3. ✅ Get admin dashboard
4. ✅ Get user dashboard
5. ✅ Get monthly summary
6. ✅ Admin can access any user dashboard
7. ✅ User cannot access another user's dashboard
8. ✅ Non-admin cannot access admin dashboard
9. ✅ Invalid month/year validation
10. ✅ Top spenders data structure

### Expected Test Output

```
========================================
DASHBOARD TEST SUITE
========================================

--- Authentication Tests ---
✓ Admin login
✓ User login

--- Admin Dashboard Tests ---
✓ Get admin dashboard
✓ Top spenders data structure

--- User Dashboard Tests ---
✓ Get user dashboard
✓ Get monthly summary

--- Authorization Tests ---
✓ Admin can access any user dashboard
✓ User cannot access another user dashboard
✓ Non-admin cannot access admin dashboard

--- Validation Tests ---
✓ Invalid month/year validation

========================================
TEST RESULTS
========================================
Passed: 10
Failed: 0
Total:  10
========================================
```

---

## Troubleshooting

### Common Issues

**Issue:** "User not found"
- **Solution:** Verify the user ID exists in the database

**Issue:** "Admin access required"
- **Solution:** Ensure you're using an admin token for admin dashboard

**Issue:** "You do not have permission to view this dashboard"
- **Solution:** Users can only view their own dashboard unless they're admin

**Issue:** "Invalid year or month"
- **Solution:** Ensure year is between 2020-2100 and month is between 1-12

**Issue:** "Empty trend data"
- **Solution:** User may not have any approved expenses in the last 30 days

---

## Best Practices

1. **Cache dashboard data** on the frontend to reduce API calls
2. **Refresh periodically** (e.g., every 5 minutes) for real-time updates
3. **Use chart libraries** like Chart.js or Recharts for visualization
4. **Handle empty states** gracefully when no data is available
5. **Show loading indicators** during data fetch
6. **Format currency** properly for display (₹ symbol, commas)
7. **Use date formatting** libraries like date-fns or moment.js
8. **Implement error boundaries** in React for better error handling

---

## Performance Considerations

1. **Aggregation Indexes**: Ensure proper indexes on `userId`, `status`, and `date` fields
2. **Caching**: Consider implementing Redis caching for frequently accessed dashboards
3. **Pagination**: For large datasets, implement pagination in aggregation queries
4. **Date Ranges**: Limit date ranges to prevent excessive data processing
5. **Concurrent Queries**: Dashboard makes multiple aggregation queries - consider using Promise.all()

---

**API Version:** 1.0
**Last Updated:** 2025-11-16
**Maintained by:** FieldX Development Team


