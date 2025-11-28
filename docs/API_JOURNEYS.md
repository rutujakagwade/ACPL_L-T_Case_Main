# Journey Management API Documentation

Complete API documentation for journey tracking, GPS location management, and distance calculation endpoints.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Endpoints](#endpoints)
   - [Start Journey](#start-journey)
   - [End Journey](#end-journey)
   - [Get Journey by ID](#get-journey-by-id)
   - [Get All Journeys](#get-all-journeys)
   - [Cancel Journey](#cancel-journey)
   - [Get Active Journey](#get-active-journey)
4. [Data Models](#data-models)
5. [Error Handling](#error-handling)
6. [GPS Offline Handling](#gps-offline-handling)
7. [Distance Calculation](#distance-calculation)
8. [Usage Examples](#usage-examples)

---

## Overview

The Journey Management API provides endpoints for tracking field agent journeys with GPS coordinates, calculating distances using Google Maps API, and managing journey lifecycle (start, end, cancel).

**Base URL:** `/api/journeys`

**Features:**
- GPS coordinate tracking
- Google Maps Distance Matrix API integration
- Haversine formula fallback for distance calculation
- GPS offline detection and handling
- Journey cost calculation
- Audit logging for all operations
- Pagination and filtering

---

## Authentication

All journey endpoints require authentication. Include the JWT access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

**Access Control:**
- Users can only manage their own journeys
- Admins can view all journeys and filter by user

---

## Endpoints

### Start Journey

Start a new journey with GPS coordinates.

**Endpoint:** `POST /api/journeys/start`

**Authentication:** Required

**Request Body:**
```json
{
  "startCoordinates": {
    "latitude": 18.5204,
    "longitude": 73.8567
  },
  "startAddress": "Pune, Maharashtra",
  "gpsOffline": false,
  "gpsOfflineReason": null,
  "deviceInfo": {
    "platform": "iOS",
    "osVersion": "16.0",
    "appVersion": "1.0.0"
  },
  "notes": "Journey to client site"
}
```

**Validation Rules:**
- `startCoordinates` (required): GPS coordinates
  - `latitude` (required): Number between -90 and 90
  - `longitude` (required): Number between -180 and 180
- `startAddress` (optional): String, max 500 characters
- `gpsOffline` (optional): Boolean, default false
- `gpsOfflineReason` (conditional): Required if gpsOffline is true
  - Valid values: `permission_denied`, `location_disabled`, `timeout`, `other`
- `deviceInfo` (optional): Object with platform, osVersion, appVersion
- `notes` (optional): String, max 500 characters

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Journey started successfully",
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "64a1b2c3d4e5f6g7h8i9j0k0",
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "status": "active",
      "gpsOffline": false,
      "deviceInfo": {
        "platform": "iOS",
        "osVersion": "16.0",
        "appVersion": "1.0.0"
      },
      "notes": "Journey to client site",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**

**400 Bad Request** - User already has an active journey:
```json
{
  "success": false,
  "message": "You already have an active journey. Please end it before starting a new one.",
  "data": {
    "activeJourneyId": "64a1b2c3d4e5f6g7h8i9j0k1"
  }
}
```

**400 Bad Request** - Validation error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "startCoordinates.latitude",
      "message": "Latitude must be between -90 and 90"
    }
  ]
}
```

---

### End Journey

End an active journey and calculate distance.

**Endpoint:** `PUT /api/journeys/:id/end`

**Authentication:** Required

**URL Parameters:**
- `id` (required): Journey ID (MongoDB ObjectId)

**Request Body:**
```json
{
  "endCoordinates": {
    "latitude": 18.5642,
    "longitude": 73.7769
  },
  "endAddress": "Hinjewadi, Pune",
  "notes": "Completed client meeting",
  "manualDistance": null
}
```

**Validation Rules:**
- `endCoordinates` (required): GPS coordinates
  - `latitude` (required): Number between -90 and 90
  - `longitude` (required): Number between -180 and 180
- `endAddress` (optional): String, max 500 characters
- `notes` (optional): String, max 500 characters
- `manualDistance` (optional): Number, 0-10000 km (overrides calculated distance)

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Journey ended successfully",
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "64a1b2c3d4e5f6g7h8i9j0k0",
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "endCoordinates": {
        "latitude": 18.5642,
        "longitude": 73.7769
      },
      "endAddress": "Hinjewadi, Pune",
      "endTimestamp": "2024-01-15T12:45:00.000Z",
      "status": "completed",
      "calculatedDistance": 8.45,
      "calculatedDuration": 25,
      "gpsOffline": false,
      "notes": "Completed client meeting",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T12:45:00.000Z"
    },
    "calculatedDistance": 8.45,
    "calculatedDuration": 25,
    "cost": 67.60,
    "distanceCalculation": {
      "distance": 8.45,
      "duration": 25,
      "source": "google"
    }
  }
}
```

**Error Responses:**

**404 Not Found** - Journey not found:
```json
{
  "success": false,
  "message": "Journey not found"
}
```

**403 Forbidden** - Not journey owner:
```json
{
  "success": false,
  "message": "You can only end your own journeys"
}
```

**400 Bad Request** - Journey already completed:
```json
{
  "success": false,
  "message": "Journey is already completed"
}
```

---

### Get Journey by ID

Get details of a specific journey.

**Endpoint:** `GET /api/journeys/:id`

**Authentication:** Required

**URL Parameters:**
- `id` (required): Journey ID (MongoDB ObjectId)

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": {
        "_id": "64a1b2c3d4e5f6g7h8i9j0k0",
        "name": "John Doe",
        "email": "john.doe@fieldx.com",
        "employeeId": "EMP001"
      },
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "endCoordinates": {
        "latitude": 18.5642,
        "longitude": 73.7769
      },
      "endAddress": "Hinjewadi, Pune",
      "endTimestamp": "2024-01-15T12:45:00.000Z",
      "status": "completed",
      "calculatedDistance": 8.45,
      "calculatedDuration": 25,
      "gpsOffline": false,
      "notes": "Completed client meeting",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T12:45:00.000Z"
    }
  }
}
```

**Error Responses:**

**404 Not Found:**
```json
{
  "success": false,
  "message": "Journey not found"
}
```

**403 Forbidden** - Users can only view their own journeys:
```json
{
  "success": false,
  "message": "You can only view your own journeys"
}
```

---

### Get All Journeys

Get all journeys with pagination and filters.

**Endpoint:** `GET /api/journeys`

**Authentication:** Required

**Query Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 10, max 100
- `status` (optional): Filter by status (`active`, `completed`, `cancelled`)
- `userId` (optional): Filter by user ID (admin only)
- `startDate` (optional): Filter by start date (ISO 8601 format)
- `endDate` (optional): Filter by end date (ISO 8601 format)

**Example Request:**
```
GET /api/journeys?page=1&limit=10&status=completed&startDate=2024-01-01&endDate=2024-01-31
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "journeys": [
      {
        "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
        "userId": {
          "_id": "64a1b2c3d4e5f6g7h8i9j0k0",
          "name": "John Doe",
          "email": "john.doe@fieldx.com",
          "employeeId": "EMP001"
        },
        "startCoordinates": {
          "latitude": 18.5204,
          "longitude": 73.8567
        },
        "startAddress": "Pune, Maharashtra",
        "startTimestamp": "2024-01-15T10:30:00.000Z",
        "endCoordinates": {
          "latitude": 18.5642,
          "longitude": 73.7769
        },
        "endAddress": "Hinjewadi, Pune",
        "endTimestamp": "2024-01-15T12:45:00.000Z",
        "status": "completed",
        "calculatedDistance": 8.45,
        "calculatedDuration": 25,
        "gpsOffline": false,
        "notes": "Completed client meeting",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T12:45:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    },
    "stats": {
      "totalDistance": 212.50,
      "totalJourneys": 25,
      "averageDistance": 8.50
    }
  }
}
```

---

### Cancel Journey

Cancel an active journey.

**Endpoint:** `PUT /api/journeys/:id/cancel`

**Authentication:** Required

**URL Parameters:**
- `id` (required): Journey ID (MongoDB ObjectId)

**Request Body:**
```json
{
  "reason": "Client meeting cancelled"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Journey cancelled successfully",
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "64a1b2c3d4e5f6g7h8i9j0k0",
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "status": "cancelled",
      "notes": "Journey cancelled: Client meeting cancelled",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**

**404 Not Found:**
```json
{
  "success": false,
  "message": "Journey not found"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "You can only cancel your own journeys"
}
```

**400 Bad Request** - Journey not active:
```json
{
  "success": false,
  "message": "Journey is already completed"
}
```

---

### Get Active Journey

Get the current active journey for the authenticated user.

**Endpoint:** `GET /api/journeys/active`

**Authentication:** Required

**Success Response (200 OK)** - Active journey found:
```json
{
  "success": true,
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "64a1b2c3d4e5f6g7h8i9j0k0",
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "status": "active",
      "gpsOffline": false,
      "notes": "Journey to client site",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Success Response (200 OK)** - No active journey:
```json
{
  "success": true,
  "data": {
    "journey": null
  },
  "message": "No active journey found"
}
```

---

## Data Models

### Journey Object

```typescript
{
  _id: ObjectId,
  userId: ObjectId | User,
  startCoordinates: {
    latitude: number,    // -90 to 90
    longitude: number    // -180 to 180
  },
  startAddress: string,  // max 500 chars
  startTimestamp: Date,
  endCoordinates: {
    latitude: number,
    longitude: number
  } | null,
  endAddress: string | null,
  endTimestamp: Date | null,
  status: 'active' | 'completed' | 'cancelled',
  gpsOffline: boolean,
  gpsOfflineReason: 'permission_denied' | 'location_disabled' | 'timeout' | 'other' | null,
  calculatedDistance: number,  // in kilometers
  calculatedDuration: number | null,  // in minutes
  expenseId: ObjectId | null,
  deviceInfo: {
    platform: string,
    osVersion: string,
    appVersion: string
  } | null,
  notes: string,  // max 500 chars
  createdAt: Date,
  updatedAt: Date
}
```

### Virtual Properties

- `durationMinutes`: Calculated duration in minutes (endTimestamp - startTimestamp)
- `isActive`: Boolean indicating if journey is active
- `startCoordinatesString`: Formatted string "lat,lng"
- `endCoordinatesString`: Formatted string "lat,lng"

---

## Error Handling

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ]
}
```

**Common HTTP Status Codes:**
- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Validation error or invalid request
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## GPS Offline Handling

When GPS is unavailable or offline, the system handles it gracefully:

**Starting a Journey with GPS Offline:**
```json
{
  "startCoordinates": {
    "latitude": 0,
    "longitude": 0
  },
  "gpsOffline": true,
  "gpsOfflineReason": "permission_denied"
}
```

**GPS Offline Reasons:**
- `permission_denied`: User denied location permissions
- `location_disabled`: GPS/location services disabled on device
- `timeout`: Location request timed out
- `other`: Other GPS-related issues

**Behavior:**
- Journey is created with `gpsOffline: true`
- Distance calculation is skipped
- `calculatedDistance` is set to 0
- No Google Maps API call is made
- Journey can still be completed normally

---

## Distance Calculation

The system uses a two-tier approach for distance calculation:

### 1. Google Maps Distance Matrix API (Primary)

**Features:**
- Accurate road distance
- Estimated travel duration
- Considers traffic and road conditions
- Retry logic with exponential backoff
- 10-second timeout

**API Call:**
```
GET https://maps.googleapis.com/maps/api/distancematrix/json
  ?origins=18.5204,73.8567
  &destinations=18.5642,73.7769
  &key=YOUR_API_KEY
  &mode=driving
  &units=metric
```

**Response:**
```json
{
  "distance": 8.45,      // kilometers
  "duration": 25,        // minutes
  "source": "google"
}
```

### 2. Haversine Formula (Fallback)

**Used When:**
- Google Maps API key not configured
- API request fails
- Rate limit exceeded
- Network error

**Formula:**
```
a = sin²(Δφ/2) + cos φ1 ⋅ cos φ2 ⋅ sin²(Δλ/2)
c = 2 ⋅ atan2(√a, √(1−a))
d = R ⋅ c
```

Where:
- φ = latitude in radians
- λ = longitude in radians
- R = Earth's radius (6371 km)

**Response:**
```json
{
  "distance": 8.32,      // kilometers (straight-line)
  "duration": null,      // not available
  "source": "haversine"
}
```

### Cost Calculation

Journey cost is calculated based on distance and rate:

```
Cost = Distance (km) × Rate (₹/km)
```

**Default Rate:** ₹8/km (configurable via `DEFAULT_DISTANCE_RATE` env variable)

**Example:**
- Distance: 8.45 km
- Rate: ₹8/km
- Cost: ₹67.60

---

## Usage Examples

### JavaScript (Fetch API)

**Start Journey:**
```javascript
const startJourney = async (coordinates, address) => {
  const response = await fetch('http://72.61.227.176:5000/api/journeys/start', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      startCoordinates: coordinates,
      startAddress: address,
      deviceInfo: {
        platform: 'web',
        osVersion: navigator.userAgent,
        appVersion: '1.0.0'
      }
    })
  });

  const data = await response.json();
  return data;
};

// Usage
const result = await startJourney(
  { latitude: 18.5204, longitude: 73.8567 },
  'Pune, Maharashtra'
);
console.log('Journey started:', result.data.journey._id);
```

**End Journey:**
```javascript
const endJourney = async (journeyId, coordinates, address) => {
  const response = await fetch(`http://72.61.227.176:5000/api/journeys/${journeyId}/end`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      endCoordinates: coordinates,
      endAddress: address
    })
  });

  const data = await response.json();
  return data;
};

// Usage
const result = await endJourney(
  '64a1b2c3d4e5f6g7h8i9j0k1',
  { latitude: 18.5642, longitude: 73.7769 },
  'Hinjewadi, Pune'
);
console.log('Distance:', result.data.calculatedDistance, 'km');
console.log('Cost:', result.data.cost, 'INR');
```

**Get All Journeys:**
```javascript
const getJourneys = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`http://72.61.227.176:5000/api/journeys?${params}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  const data = await response.json();
  return data;
};

// Usage
const result = await getJourneys({
  page: 1,
  limit: 10,
  status: 'completed',
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});
console.log('Total journeys:', result.data.pagination.total);
console.log('Total distance:', result.data.stats.totalDistance, 'km');
```

### cURL

**Start Journey:**
```bash
curl -X POST http://72.61.227.176:5000/api/journeys/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "startCoordinates": {
      "latitude": 18.5204,
      "longitude": 73.8567
    },
    "startAddress": "Pune, Maharashtra"
  }'
```

**End Journey:**
```bash
curl -X PUT http://72.61.227.176:5000/api/journeys/64a1b2c3d4e5f6g7h8i9j0k1/end \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "endCoordinates": {
      "latitude": 18.5642,
      "longitude": 73.7769
    },
    "endAddress": "Hinjewadi, Pune"
  }'
```

**Get All Journeys:**
```bash
curl -X GET "http://72.61.227.176:5000/api/journeys?page=1&limit=10&status=completed" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Get Active Journey:**
```bash
curl -X GET http://72.61.227.176:5000/api/journeys/active \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Cancel Journey:**
```bash
curl -X PUT http://72.61.227.176:5000/api/journeys/64a1b2c3d4e5f6g7h8i9j0k1/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "reason": "Client meeting cancelled"
  }'
```

---

## Best Practices

1. **GPS Permissions**: Always request location permissions before starting a journey
2. **Error Handling**: Handle GPS offline scenarios gracefully
3. **Active Journey Check**: Check for active journey before starting a new one
4. **Distance Validation**: Validate that start and end coordinates are different
5. **Audit Trail**: All journey actions are logged for audit purposes
6. **Rate Limiting**: Implement client-side rate limiting for API calls
7. **Offline Support**: Cache journey data locally for offline scenarios
8. **Battery Optimization**: Minimize GPS polling frequency to save battery

---

## Troubleshooting

**Issue: "You already have an active journey"**
- Solution: End or cancel the existing active journey first
- Check: `GET /api/journeys/active`

**Issue: Distance calculation returns 0**
- Possible causes:
  - GPS offline mode enabled
  - Google Maps API key not configured
  - Start and end coordinates are the same
- Solution: Check `distanceCalculation.source` in response

**Issue: "Invalid GPS coordinates"**
- Solution: Ensure latitude is between -90 and 90, longitude between -180 and 180
- Check coordinate format: `{ latitude: number, longitude: number }`

**Issue: Google Maps API rate limit exceeded**
- Solution: System automatically falls back to Haversine formula
- Check: `distanceCalculation.source` will be "haversine"

---

## Support

For issues or questions:
- Email: support@fieldx.com
- Documentation: https://docs.fieldx.com
- GitHub: https://github.com/fieldx/fieldx

---

**Last Updated:** January 2024
**API Version:** 1.0.0

### End Journey

End an active journey and calculate distance.

**Endpoint:** `PUT /api/journeys/:id/end`

**Authentication:** Required

**URL Parameters:**
- `id` (required): Journey ID (MongoDB ObjectId)

**Request Body:**
```json
{
  "endCoordinates": {
    "latitude": 18.5642,
    "longitude": 73.7769
  },
  "endAddress": "Hinjewadi, Pune",
  "notes": "Completed client meeting",
  "manualDistance": null
}
```

**Validation Rules:**
- `endCoordinates` (required): GPS coordinates
  - `latitude` (required): Number between -90 and 90
  - `longitude` (required): Number between -180 and 180
- `endAddress` (optional): String, max 500 characters
- `notes` (optional): String, max 500 characters
- `manualDistance` (optional): Number, 0-10000 km (overrides calculated distance)

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Journey ended successfully",
  "data": {
    "journey": {
      "_id": "64a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "64a1b2c3d4e5f6g7h8i9j0k0",
      "startCoordinates": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "startAddress": "Pune, Maharashtra",
      "startTimestamp": "2024-01-15T10:30:00.000Z",
      "endCoordinates": {
        "latitude": 18.5642,
        "longitude": 73.7769
      },
      "endAddress": "Hinjewadi, Pune",
      "endTimestamp": "2024-01-15T12:45:00.000Z",

