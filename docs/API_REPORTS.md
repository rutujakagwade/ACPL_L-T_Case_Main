# Reports API Documentation

**Base URL:** `/api/reports`

**Authentication:** Required (JWT Token)

**Authorization:** Admin and Super Admin only

---

## Table of Contents

1. [Generate Expense Report](#generate-expense-report)
2. [Report Data Structure](#report-data-structure)
3. [Error Responses](#error-responses)
4. [Rate Limiting](#rate-limiting)
5. [Examples](#examples)

---

## Generate Expense Report

Generate comprehensive expense reports in Excel or CSV format with customizable filters.

### Endpoint

```
GET /api/reports/expense-report
```

### Authentication

- **Required:** Yes
- **Roles:** Admin, Super Admin
- **Header:** `Authorization: Bearer <token>`

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `startDate` | String (ISO 8601) | Yes | Start date for report range (e.g., "2024-01-01T00:00:00.000Z") |
| `endDate` | String (ISO 8601) | Yes | End date for report range (e.g., "2024-01-31T23:59:59.999Z") |
| `employeeId` | String (ObjectId) | No | Filter by specific employee. If not provided, includes all employees (based on RBAC) |
| `format` | String | Yes | Report format: `"excel"` or `"csv"` |
| `status` | String | No | Filter by expense status: `"approved"`, `"pending"`, `"rejected"`, or `"all"` (default: "all") |

### RBAC Behavior

- **Super Admin:** Can generate reports for all employees
- **Admin:** Can only generate reports for their assigned employees
- If `employeeId` is provided, the user must have permission to view that employee's data

### Response

**Success (200 OK):**

Returns a file download with appropriate headers:

```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet (for Excel)
Content-Type: text/csv (for CSV)
Content-Disposition: attachment; filename="expense-report-<timestamp>.xlsx"
```

**Error Responses:**

- `400 Bad Request` - Invalid parameters or date range
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - User does not have admin/superadmin role
- `404 Not Found` - No expenses found for the selected criteria
- `429 Too Many Requests` - Rate limit exceeded (max 10 requests per hour)
- `500 Internal Server Error` - Server error during report generation

### Validation Rules

1. **Date Range:**
   - Both `startDate` and `endDate` are required
   - Dates must be valid ISO 8601 format
   - `startDate` must be before or equal to `endDate`

2. **Format:**
   - Must be either `"excel"` or `"csv"` (case-insensitive)

3. **Status:**
   - If provided, must be one of: `"approved"`, `"pending"`, `"rejected"`, `"all"`

4. **Employee ID:**
   - If provided, must be a valid MongoDB ObjectId
   - User must have permission to view the employee's data

---

## Report Data Structure

### Excel Format

The Excel report contains **3 sheets**:

#### Sheet 1: Summary

Contains report metadata and summary statistics:

- Report title and date range
- Employee name (if single employee selected)
- Summary statistics:
  - Total Expenses Count
  - Total Approved Expenses
  - Total Pending Expenses
  - Total Rejected Expenses
  - Grand Total KM
  - Grand Total KM Cost (₹)
  - Grand Total Expense Amount (₹)
  - Grand Total Amount (₹)

#### Sheet 2: Expense Details

Contains detailed expense data with the following columns:

| Column | Description | Format |
|--------|-------------|--------|
| Date of Expense | Date when expense was created | DD/MM/YYYY |
| Customer Name | Journey name (customer visited) | Text or "N/A" |
| Nature of Work | Expense type | Journey/Food/Accessories/Other |
| Site Location | Journey end location (city/area) | Text or "N/A" |
| Expense Type | Type of expense submission | Journey/Food/Accessories/Other |
| Total KM | Total distance traveled | Number (2 decimals) |
| KM Cost (₹) | Distance cost (Total KM × ₹8) | Currency (₹) |
| Expense Amount (₹) | Actual expense amount submitted | Currency (₹) |
| Total Amount (₹) | Sum of KM Cost + Expense Amount | Currency (₹) |
| Status | Expense status | Pending/Approved/Rejected |
| Approved By | Admin who approved | Name or "N/A" |
| Approved Date | Date of approval | DD/MM/YYYY or "N/A" |

**Features:**
- Professional formatting with blue header (#4299E1)
- Borders on all cells
- Currency columns formatted with ₹ symbol
- Auto-fit column widths
- Frozen header row
- Subtotals for each employee (if multiple employees)
- Grand total row at the bottom

#### Sheet 3: Employee-wise Summary

(Only included if multiple employees are in the report)

Contains summary for each employee:

| Column | Description |
|--------|-------------|
| Employee Name | Full name of employee |
| Total Expenses | Count of expenses |
| Total KM | Sum of all kilometers |
| Total KM Cost (₹) | Sum of all KM costs |
| Total Expense Amount (₹) | Sum of all expense amounts |
| Total Amount (₹) | Sum of all total amounts |

### CSV Format

The CSV report contains a single file with all expense details (same columns as Excel Sheet 2).

**Features:**
- Header row included
- Comma-separated values
- Dates formatted as DD/MM/YYYY
- Currency values with 2 decimal places
- No special formatting (plain text)

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "message": "Start date and end date are required"
}
```

```json
{
  "success": false,
  "message": "Format must be either \"csv\" or \"excel\""
}
```

```json
{
  "success": false,
  "message": "Invalid date format. Use ISO 8601 format (YYYY-MM-DD)"
}
```

```json
{
  "success": false,
  "message": "Start date must be before or equal to end date"
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "message": "Access denied. Admin or Super Admin role required"
}
```

### 404 Not Found

```json
{
  "success": false,
  "message": "No expenses found for the selected criteria"
}
```

### 429 Too Many Requests

```json
{
  "success": false,
  "message": "Too many report requests. Please try again later."
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Failed to generate report",
  "error": "Error details..."
}
```

---

## Rate Limiting

To prevent abuse, the report generation endpoint has strict rate limiting:

- **Limit:** 10 requests per hour per user
- **Window:** 1 hour (60 minutes)
- **Scope:** Per authenticated user (based on JWT token)

If the rate limit is exceeded, the API will return a `429 Too Many Requests` error.

**Headers:**

The response includes rate limit information in headers:

```
RateLimit-Limit: 10
RateLimit-Remaining: 7
RateLimit-Reset: 1640000000
```

---

## Examples

### Example 1: Generate Excel Report for All Employees (Last 30 Days)

**Request:**

```http
GET /api/reports/expense-report?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z&format=excel&status=all
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**

```
Status: 200 OK
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="expense-report-1640000000.xlsx"

[Binary Excel file data]
```

---

### Example 2: Generate CSV Report for Specific Employee (Approved Only)

**Request:**

```http
GET /api/reports/expense-report?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z&employeeId=65a1b2c3d4e5f6g7h8i9j0k1&format=csv&status=approved
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**

```
Status: 200 OK
Content-Type: text/csv
Content-Disposition: attachment; filename="expense-report-1640000000.csv"

Date of Expense,Customer Name,Nature of Work,Site Location,Expense Type,Total KM,KM Cost (₹),Expense Amount (₹),Total Amount (₹),Status,Approved By,Approved Date
15/01/2024,Crystal Aggregates,Journey,Kemba Kalyan,Journey,120.00,960.00,820.00,1780.00,Approved,Admin Name,16/01/2024
...
```

---

### Example 3: JavaScript/Axios Implementation

```javascript
import axios from 'axios';

const generateExpenseReport = async () => {
  try {
    const params = {
      startDate: new Date('2024-01-01').toISOString(),
      endDate: new Date('2024-01-31').toISOString(),
      format: 'excel',
      status: 'all'
      // employeeId: '65a1b2c3d4e5f6g7h8i9j0k1' // Optional
    };

    const response = await axios.get('/api/reports/expense-report', {
      params,
      responseType: 'blob', // Important for file download
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `expense-report-${Date.now()}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    console.log('Report downloaded successfully!');
  } catch (error) {
    console.error('Error generating report:', error);
    if (error.response?.status === 404) {
      alert('No expenses found for the selected criteria');
    } else if (error.response?.status === 429) {
      alert('Too many report requests. Please try again later.');
    } else {
      alert('Failed to generate report. Please try again.');
    }
  }
};
```

---

### Example 4: cURL Command

```bash
# Excel report for all employees
curl -X GET "http://72.61.227.176:5000/api/reports/expense-report?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z&format=excel&status=all" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output expense-report.xlsx

# CSV report for specific employee (approved only)
curl -X GET "http://72.61.227.176:5000/api/reports/expense-report?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z&employeeId=65a1b2c3d4e5f6g7h8i9j0k1&format=csv&status=approved" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output expense-report.csv
```

---

## Important Notes

### Distance Rate

The distance rate is currently **fixed at ₹8 per kilometer**. This is hardcoded in the report controller but should be made configurable in future versions.

**Calculation:**
```
KM Cost = Total KM × ₹8
Total Amount = KM Cost + Expense Amount
```

### Journey Association

Some expenses may not have an associated journey (e.g., food, accessories, other expenses). In such cases:

- **Customer Name:** "N/A"
- **Nature of Work:** Expense type (Food/Accessories/Other)
- **Site Location:** "N/A"
- **Total KM:** 0
- **KM Cost:** ₹0

### Date Formatting

All dates in the report are formatted as **DD/MM/YYYY** for consistency and readability.

### Currency Formatting

All currency values are formatted with:
- **Symbol:** ₹ (Indian Rupee)
- **Decimals:** 2 decimal places
- **Format:** ₹1,234.56

### Audit Logging

Every report generation is logged in the Audit model with the following details:

```json
{
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "action": "REPORT_GENERATED",
  "details": {
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-31T23:59:59.999Z",
    "employeeId": "all",
    "format": "excel",
    "status": "all",
    "recordCount": 150
  }
}
```

---

## Changelog

### Version 1.0.0 (2024-11-24)

- Initial release of Reports API
- Support for Excel and CSV formats
- RBAC-based filtering (Admin/Super Admin)
- Rate limiting (10 requests per hour)
- Comprehensive expense data with 12 columns
- Multi-sheet Excel reports with professional formatting
- Employee-wise summary and subtotals
- Audit logging for all report generations

---

**Last Updated:** 2024-11-25
**API Version:** 1.0.0
**Maintained By:** FieldX Development Team

