# INFO.md - FieldX System Information & Technical Details

## 📖 Table of Contents
1. [System Overview](#system-overview)
2. [Project Modules & Platforms](#project-modules--platforms)
3. [Key System Behaviors](#key-system-behaviors)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Core Workflows](#core-workflows)
6. [Technical Architecture](#technical-architecture)
7. [Data Flow Diagrams](#data-flow-diagrams)
8. [API Reference](#api-reference)
9. [Database Schema](#database-schema)
10. [Business Logic](#business-logic)
11. [Security Implementation](#security-implementation)
12. [File Upload Strategy](#file-upload-strategy)
13. [GPS & Location Services](#gps--location-services)
14. [Offline Functionality](#offline-functionality)
15. [Calculation Engine](#calculation-engine)
16. [UI/UX Specifications](#uiux-specifications)
17. [Deployment Architecture](#deployment-architecture)
18. [Tech Stack Details](#tech-stack-details)

---

## 🎯 System Overview

### Purpose
FieldX is a full-stack expense & travel tracking application for organizations with field staff. It automates:
- **Journey tracking** with GPS start/end coordinates via Google Maps API
- **Automatic + manual KM entry** with pre-configured INR rates to calculate journey expense
- **Food/Accessory/Other expense logging** with photo/document attachments
- **Monthly approval workflow** with percentage-based variance filters (≤10%, 10–20%, >20%)
- **Advance balance and reimbursement management** with real-time reconciliation
- **Admin dashboards** (web & Windows) for oversight and reporting
- **User app** (Android) with offline-first GPS prompt & file uploads
- **Complete CRUD** via secure Node/Express API
- **MongoDB** for storage and **Cloudinary** for media

### Key Differentiators
1. **Dual Distance Tracking:** System-calculated (Google Maps) + Manual entry (non-destructive)
2. **Variance-Based Filtering:** Smart filters for ≤10%, 10-20%, and >20% discrepancies with bulk approve
3. **GPS Offline Detection:** Explicitly records when GPS is unavailable with "GPS Turned Off" indicator
4. **Month-Lock Mechanism:** Enforces sequential month closure before next approvals
5. **Advance Balance Ledger:** Real-time balance tracking with historical audit trail
6. **Offline-First Mobile:** Queues expenses when offline, syncs automatically when online
7. **Three Distance Options:** System (Google Maps), Manual (User), Admin Override

### Target Users
- **Field Agents:** Sales reps, delivery personnel, service engineers, field technicians
- **Admins:** Finance managers, team leads, department heads, accounting staff
- **Organization Size:** 10-500 employees per deployment

---

## 📁 Project Modules & Platforms

| Module | Platform | Description |
|-------|----------|-------------|
| **Admin Web** | Browser (React) | Employee management, approvals, dashboards, variance filter, advance allocation, historical records |
| **Admin Windows App** | Electron Desktop | Same as web, desktop packaged, no GPS tracking, optional local MongoDB instance support |
| **User Android App** | React Native (Expo) | Journey tracking with GPS, manual KM, expenses, attachments, history, offline queueing |
| **Backend Server** | Node/Express | All APIs, JWT auth, Google Maps integration, CRUD, file uploads, business logic |
| **Database** | MongoDB | Employee, journeys, expenses, balances, approvals, audit logs |
| **DevOps** | Docker + VPS | Deployment with NGINX reverse proxy, SSL certs, container orchestration |

---

## 🔐 Key System Behaviors

### Critical Rules
1. **GPS Must Be ON** → If OFF, system captures `"GPS Turned Off"` and records `gpsOffline: true` with no coordinates
2. **Non-Destructive Distance Entry** → User cannot overwrite system distance, only **add manual distance** as second option
3. **Monthly Cycle Locking** → Admin must close month N before approving month N+1 expenses
4. **Variance-Based Workflow:**
   - **≤10% difference** → **Bulk approve** (green indicator)
   - **10–20% difference** → **Manual review** (yellow indicator)
   - **>20%** → **Manual entry required** (red indicator)
5. **Balance Auto-Update** → Advance balance updates only after admin approval, not on expense submission
6. **Card Timestamp** → Each expense card has timestamp on "Close/Submit" CTA
7. **Three Distance Options:**
   - **Option 1:** System-calculated distance (Google Maps)
   - **Option 2:** User manual distance
   - **Option 3:** Admin override distance (when variance is high)
8. **Proof Attachments** → Stored in Cloudinary, only URL + metadata in database
9. **Audit Trail** → Every admin approval/adjustment creates audit record with who/what/when/reason
10. **File Validation** → Server checks file type, size, and GPS coordinate plausibility

---

## 👥 User Roles & Permissions

### **User (Field Agent)**
**Capabilities:**
- ✅ Log in with assigned email/password
- ✅ Start/end journeys with GPS tracking
- ✅ Add manual distance (in addition to system distance)
- ✅ Create expense cards (food, accessories, other)
- ✅ Upload proof attachments (image/PDF/Word)
- ✅ View personal expense history
- ✅ Check current balance (advance - approved)
- ✅ Filter history by date, category, status
- ✅ Submit expenses for approval

**Restrictions:**
- ❌ Cannot access other users' data
- ❌ Cannot approve own expenses
- ❌ Cannot modify submitted expenses (only admins can)
- ❌ Cannot access admin dashboard or reports

### **Admin**
**Capabilities:**
- ✅ All user capabilities (if logging into mobile)
- ✅ Create/edit/delete employee accounts
- ✅ View all employees and their data
- ✅ Access admin web dashboard
- ✅ Review pending approvals with filters
- ✅ Approve/reject expenses with override
- ✅ Add admin distance (third option)
- ✅ Bulk approve expenses (≤10% variance)
- ✅ Add advance payments with proof
- ✅ Close monthly cycles
- ✅ View historical records and audit trails
- ✅ Generate reports and analytics

**Restrictions:**
- ❌ Cannot delete approved expenses (audit trail)
- ❌ Cannot reopen closed months without system override

---

## 🔄 Core Workflows

### **Workflow 1: Journey Expense Submission (User)**

```
1. User logs into mobile app
   ↓
2. Taps "Start Journey"
   ↓ (System checks GPS permission)
3. GPS captures start coordinates + timestamp
   ↓
4. User travels to destination
   ↓
5. Taps "End Journey"
   ↓ (GPS captures end coordinates)
6. System calls Google Maps Distance Matrix API
   ↓
7. System calculates: distance × pre-configured rate
   ↓
8. User reviews system-calculated amount
   ↓
9. (Optional) User adds manual distance
   → System recalculates with manual distance
   ↓
10. User attaches proof (optional)
   ↓
11. User taps "Submit"
   ↓
12. Expense card created with status: "pending"
   ↓
13. User sees card in history with balance deduction (pending)
```

**Edge Cases:**
- **GPS Disabled:** System records `gpsOffline: true`, shows "GPS Turned Off" on card
- **No Internet:** Expense queued locally, synced when online
- **API Failure:** Fallback to manual distance entry only

---

### **Workflow 2: Non-Journey Expense Submission (User)**

```
1. User taps "Add Expense"
   ↓
2. Selects category: Food / Accessories / Other
   ↓
3. Enters description (e.g., "Client lunch at restaurant")
   ↓
4. Enters amount (e.g., ₹850)
   ↓
5. (Optional) Takes photo or uploads PDF proof
   ↓
6. Taps "Submit"
   ↓
7. File uploads to Cloudinary (if attached)
   ↓
8. Expense card created
   ↓
9. User sees in history with pending status
```

---

### **Workflow 3: Expense Approval (Admin)**

```
1. Admin logs into web dashboard
   ↓
2. Navigates to "Pending Approvals" tab
   ↓
3. Sees list of expenses with filters:
   - Employee filter
   - Date range filter
   - Variance filter (≤10%, 10-20%, >20%)
   ↓
4. Admin applies filter: "Show ≤10% variance"
   ↓
5. System displays expenses where |system - manual| / system ≤ 10%
   ↓
6. Admin clicks "Bulk Approve" (approves all in one click)
   ↓
   OR
   ↓
7. Admin reviews individual expense:
   - Views journey on map
   - Compares system (Option 1) vs manual (Option 2)
   - Reviews attached proofs
   ↓
8. Admin can:
   a) Approve as-is (system or manual amount)
   b) Add custom distance (Option 3) and approve
   c) Reject with reason
   ↓
9. Admin enters approval notes (optional)
   ↓
10. Taps "Approve"
   ↓
11. System updates:
    - Expense status: "approved"
    - Approved amount: selected option
    - Employee balance: decremented
    - Audit log: created
   ↓
12. Employee sees updated balance on mobile
```

---

### **Workflow 4: Month Closing (Admin)**

```
1. Admin navigates to "Month Management"
   ↓
2. Selects employee and month (e.g., "John Doe - October 2025")
   ↓
3. System checks: All expenses for that month approved/rejected?
   ↓ (If YES)
4. Admin clicks "Close Month"
   ↓
5. System creates MonthLock record
   ↓
6. Future attempts to approve October expenses = blocked
   ↓
7. Admin can now proceed to November approvals
```

**Business Rule:** Cannot approve Month N+1 until Month N is closed.

---

### **Workflow 5: Advance Payment (Admin)**

```
1. Admin navigates to "Advances" tab
   ↓
2. Selects employee from dropdown
   ↓
3. Enters amount (e.g., ₹5000)
   ↓
4. Uploads payment proof (bank transfer screenshot, receipt)
   ↓
5. Adds notes (e.g., "Monthly travel advance")
   ↓
6. Clicks "Add Advance"
   ↓
7. System:
   - Creates Advance record
   - Increments employee's balance: +₹5000
   - Uploads proof to Cloudinary
   - Records in audit log
   ↓
8. Employee sees updated balance on mobile: ₹5000
```

---

## 🏗️ Technical Architecture

### **System Components**

```
┌───────────────────────────────────────────────────────────┐
│                    Client Layer                           │
├──────────────┬──────────────────┬─────────────────────────┤
│  Web Admin   │ Windows Desktop  │   Android Mobile        │
│  (React)     │   (Electron)     │  (React Native/Expo)    │
│  Port 3000   │   Standalone     │   Expo CLI              │
└──────┬───────┴────────┬─────────┴──────────┬──────────────┘
       │                │                    │
       │                │                    │
       └────────────────┼────────────────────┘
                        │
              ┌─────────▼──────────┐
              │   NGINX (80/443)   │ ← SSL Termination
              │   Reverse Proxy    │
              └─────────┬──────────┘
                        │
              ┌─────────▼──────────┐
              │  API Server        │
              │  (Express)         │
              │  Port 5000         │
              └─────────┬──────────┘
                        │
       ┌────────────────┼────────────────┐
       │                │                │
 ┌─────▼─────┐   ┌─────▼──────┐  ┌──────▼───────┐
 │ MongoDB   │   │ Cloudinary │  │ Google Maps  │
 │ Database  │   │  Storage   │  │     API      │
 └───────────┘   └────────────┘  └──────────────┘
```

### **Technology Stack Details**

#### **Backend**
- **Runtime:** Node.js 18.x LTS
- **Framework:** Express.js 4.x
- **Database:** MongoDB 6.0+ via Mongoose 8.x
- **Authentication:** JWT (jsonwebtoken 9.x)
- **File Upload:** Multer 1.x → Cloudinary SDK
- **Validation:** Joi 17.x
- **Security:** Helmet, express-rate-limit, bcrypt
- **Environment:** dotenv
- **HTTP Client:** axios (for Google Maps API)

#### **Frontend - Web Admin**
- **Build Tool:** Vite 5.x
- **Framework:** React 18.x
- **Routing:** React Router 6.x
- **State:** React Context + useState/useReducer
- **HTTP:** Axios
- **Styling:** Tailwind CSS 3.x
- **Components:** shadcn/ui (Radix UI primitives)
- **Forms:** React Hook Form + Zod
- **Charts:** Recharts
- **Date:** date-fns

#### **Mobile - User App**
- **Framework:** React Native via Expo SDK 51+
- **Navigation:** React Navigation 6.x
- **Location:** expo-location
- **Storage:** expo-secure-store, AsyncStorage
- **Camera:** expo-image-picker
- **Documents:** expo-document-picker
- **Network:** axios + NetInfo
- **Maps:** react-native-maps

#### **Desktop - Windows Admin**
- **Shell:** Electron 28.x
- **Builder:** Electron Forge or electron-builder
- **Content:** Web admin build (same as browser)
- **Native:** No native modules (keep it simple)

#### **DevOps**
- **Containerization:** Docker 24.x + Docker Compose
- **Web Server:** NGINX 1.25+
- **SSL:** Certbot (Let's Encrypt)
- **Process Manager:** PM2 (if not using Docker)
- **VPS:** Ubuntu 22.04 LTS

---

## 📊 Data Flow Diagrams

### **Journey Expense Complete Flow**

```
[Mobile App User] 
       ↓
   Tap "Start Journey"
       ↓
Check GPS Permission (expo-location)
       ↓
   ┌─────────────────────┐
   │ Permission Granted? │
   └─────────┬───────────┘
             │
    ┌────────┴────────┐
    │ YES             │ NO
    ↓                 ↓
Capture GPS      Show Permission
Coords + Time    Prompt Dialog
    ↓                 ↓
POST /start      User Grants or
    ↓            Sets gpsOffline=true
Save to DB           ↓
    ↓            Continue with
Return Journey   manual-only mode
    │
    ↓
[User Travels...]
Active Journey Indicator Shows
    │
    ↓
Tap "End Journey"
    ↓
Capture End GPS Coords
    ↓
POST /journeys/end/:id
    ↓
┌─────────────────────────┐
│  Server Side Processing │
├─────────────────────────┤
│ 1. Validate coordinates │
│ 2. Call Google Maps API │
│ 3. Calculate distance   │
│ 4. Apply rate (₹8/km)   │
│ 5. Create Expense       │
└────────┬────────────────┘
         ↓
Return Journey + Expense + Calculated Amounts
         ↓
[Mobile App Shows Results]
    ↓
┌──────────────────────────┐
│ System Distance: 23.5 km │
│ Amount: ₹188             │
│                          │
│ [Add Manual Distance?]   │
└──────────┬───────────────┘
           ↓
User Optionally Adds Manual: 25 km
           ↓
Recalculate: 25 × 8 = ₹200
           ↓
Show Both Options:
  Option 1: ₹188 (system)
  Option 2: ₹200 (manual)
           ↓
User Adds Proof Photo/PDF
           ↓
Tap "Submit Expense"
           ↓
POST /api/expenses (with journey data)
           ↓
Expense Created with status: 'pending'
           ↓
User Sees in History with Pending Badge
```

### **File Upload Complete Flow**

```
[Client - Web or Mobile]
       ↓
User Selects File (Photo/PDF/Doc)
       ↓
┌─────────────────────┐
│   Is it an image?   │
└──────┬─────────┬────┘
       │ YES     │ NO
       ↓         ↓
  Compress    Skip compression
  (1200px,    (PDF/Doc)
   quality 70%)
       │         │
       └────┬────┘
            ↓
Create FormData with file
            ↓
POST /api/uploads
    Content-Type: multipart/form-data
            ↓
┌─────────────────────────┐
│   Server: Multer        │
├─────────────────────────┤
│ 1. Receive in memory    │
│ 2. Validate file type   │
│ 3. Check size ≤ 10MB    │
└────────┬────────────────┘
         ↓
    Valid file?
    ┌────┴────┐
    │ YES     │ NO
    ↓         ↓
Upload to   Return 400
Cloudinary  Error
    ↓
┌─────────────────────────┐
│   Cloudinary Processing │
├─────────────────────────┤
│ 1. Store in folder      │
│    fieldx/proofs/YYYY/MM│
│ 2. Apply transformations│
│    (auto quality, format)│
│ 3. Generate URL         │
└────────┬────────────────┘
         ↓
Return to Server:
{
  url: "https://res.cloudinary.com/.../file.jpg",
  public_id: "...",
  format: "jpg",
  bytes: 245678
}
         ↓
Server Returns to Client:
{
  success: true,
  url: "...",
  filename: "receipt.jpg",
  size: 245678,
  type: "image/jpeg",
  uploadedAt: "2025-11-15T10:30:00Z"
}
         ↓
[Client Stores URL]
    ↓
Attach URL to Expense/Advance record
    ↓
Submit to POST /api/expenses or /api/advances
    ↓
MongoDB stores: { attachments: [{ url, type, filename, ... }] }
    ↓
[Later] Admin/User views attachment
    ↓
Click attachment → Fetch from Cloudinary URL → Display
```

### **Approval Workflow with Variance Logic**

```
[Admin Dashboard - Approvals Page]
       ↓
Fetches: GET /api/expenses?status=pending
       ↓
Displays Table with Columns:
  - Employee Name
  - Date
  - Type (Journey/Food/etc)
  - System Distance
  - Manual Distance
  - Variance %
  - Amount
  - Status
       ↓
Admin Applies Variance Filter: "Show ≤10%"
       ↓
┌──────────────────────────────────┐
│   Server Filter Logic            │
├──────────────────────────────────┤
│ For each expense where           │
│ type = 'journey':                │
│                                  │
│ variance = |manual - system|     │
│            ─────────────────     │
│               system              │
│            × 100                  │
│                                  │
│ Return only where variance ≤ 10  │
└────────────┬─────────────────────┘
             ↓
Table Shows Filtered Results
All rows have GREEN badge (≤10%)
             ↓
Admin Sees "Bulk Approve" Button Enabled
             ↓
┌─────────────────────────────────┐
│   Admin has 2 options:          │
├─────────────────────────────────┤
│ 1. Click "Bulk Approve All"     │
│    → Approves all visible rows  │
│                                 │
│ 2. Click individual row         │
│    → Opens detail modal         │
└────────┬────────────────────────┘
         ↓
    [Option 2: Detail Modal Opens]
         ↓
┌──────────────────────────────────┐
│   Expense Detail Modal           │
├──────────────────────────────────┤
│ Journey Map (if applicable)      │
│ ┌──────────────────────────────┐ │
│ │ [Google Maps showing route]  │ │
│ │ Start: Pune Station          │ │
│ │ End: Hinjewadi IT Park       │ │
│ └──────────────────────────────┘ │
│                                  │
│ Distance Comparison:             │
│ ┌──────────────────────────────┐ │
│ │ Option 1 (System - Google):  │ │
│ │   23.5 km × ₹8 = ₹188       │ │
│ │ ✓ Select                     │ │
│ ├──────────────────────────────┤ │
│ │ Option 2 (User Manual):      │ │
│ │   25.0 km × ₹8 = ₹200       │ │
│ │ ○ Select                     │ │
│ ├──────────────────────────────┤ │
│ │ Option 3 (Admin Override):   │ │
│ │   [24] km × ₹8 = ₹192       │ │
│ │ ○ Select  [Input field]     │ │
│ └──────────────────────────────┘ │
│                                  │
│ Variance: 6.38% (GREEN)          │
│                                  │
│ Proof Attachments:               │
│ ┌──────────────────────────────┐ │
│ │ 📷 receipt_001.jpg [View]   │ │
│ └──────────────────────────────┘ │
│                                  │
│ Admin Notes:                     │
│ ┌──────────────────────────────┐ │
│ │ [Textarea for notes]         │ │
│ └──────────────────────────────┘ │
│                                  │
│ [Approve] [Reject]               │
└────────┬─────────────────────────┘
         ↓
Admin Selects Option 2, Adds Note, Clicks "Approve"
         ↓
POST /api/expenses/:id/approve
{
  approvedOption: 2,
  adminNotes: "Manual distance reasonable for traffic"
}
         ↓
┌──────────────────────────────────┐
│   Server Approval Processing     │
├──────────────────────────────────┤
│ 1. Validate expense exists       │
│ 2. Check not already approved    │
│ 3. Check month not locked        │
│ 4. Calculate final amount:       │
│    finalAmount = 25 × 8 = ₹200  │
│ 5. Update Expense:               │
│    - status = 'approved'         │
│    - approvedAmount = 200        │
│    - approvedOption = 2          │
│    - approvedBy = admin._id      │
│    - approvalDate = now()        │
│    - adminNotes = "..."          │
│ 6. Calculate user new balance:   │
│    currentBalance = 5000         │
│    newBalance = 5000 - 200       │
│                = 4800            │
│ 7. Update User:                  │
│    user.advanceBalance = 4800    │
│ 8. Create Audit Record:          │
│    {                             │
│      action: 'EXPENSE_APPROVED', │
│      performedBy: admin._id,     │
│      targetExpense: expense._id, │
│      changes: { ... },           │
│      timestamp: now()            │
│    }                             │
└────────┬─────────────────────────┘
         ↓
Return Success Response:
{
  success: true,
  expense: { ...updated expense... },
  newBalance: 4800,
  audit: { ...audit record... }
}
         ↓
[Admin Dashboard Updates]
    ↓
- Row removed from pending list
- Success toast: "Expense approved ₹200"
- Dashboard stats refresh
    ↓
[Mobile User Sees Update]
    ↓
- Expense status: APPROVED (green badge)
- Balance updated: ₹4800 (was ₹5000)
- Notification: "Expense approved by admin"
```

---

## 🔌 API Reference

### **Base URL**
- Development: `http://72.61.227.176:5000/api`
- Production: `https://your-domain.com/api`

### **Authentication Endpoints**

#### **POST `/auth/login`**
Login and receive JWT token.

**Request:**
```json
{
  "email": "user@company.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@company.com",
    "name": "John Doe",
    "role": "user",
    "advanceBalance": 5000
  }
}
```

---

#### **POST `/auth/refresh`**
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### **Employee Management**

#### **POST `/employees`** (Admin Only)
Create new employee.

**Request:**
```json
{
  "email": "agent@company.com",
  "password": "TempPass123",
  "name": "Jane Smith",
  "employeeId": "EMP001",
  "bankDetails": {
    "accountNumber": "1234567890",
    "ifsc": "SBIN0001234",
    "bankName": "State Bank of India"
  },
  "upiId": "janesmith@paytm"
}
```

**Response:**
```json
{
  "success": true,
  "employee": {
    "id": "507f1f77bcf86cd799439012",
    "email": "agent@company.com",
    "name": "Jane Smith",
    "role": "user",
    "createdAt": "2025-11-15T10:30:00Z"
  }
}
```

---

#### **GET `/employees`** (Admin Only)
List all employees.

**Query Params:** `?page=1&limit=20&search=jane`

**Response:**
```json
{
  "success": true,
  "employees": [
    {
      "id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "agent@company.com",
      "advanceBalance": 3500,
      "isActive": true,
      "pendingExpenses": 2
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "pages": 3
  }
}
```

---

### **Journey Management**

#### **POST `/journeys/start`** (User)
Start a new journey.

**Request:**
```json
{
  "coordinates": {
    "latitude": 18.5204,
    "longitude": 73.8567
  },
  "address": "Pune Railway Station, MH",
  "gpsOffline": false
}
```

**Response:**
```json
{
  "success": true,
  "journey": {
    "id": "507f1f77bcf86cd799439013",
    "startCoordinates": { "lat": 18.5204, "lng": 73.8567 },
    "startAddress": "Pune Railway Station, MH",
    "startTime": "2025-11-15T09:15:00Z",
    "status": "active"
  }
}
```

---

#### **POST `/journeys/end/:journeyId`** (User)
End journey and create expense.

**Request:**
```json
{
  "coordinates": {
    "latitude": 18.5642,
    "longitude": 73.7769
  },
  "address": "Hinjewadi Phase 1, Pune",
  "gpsOffline": false,
  "manualDistance": 25.5,
  "attachments": [
    "https://res.cloudinary.com/.../image.jpg"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "journey": {
    "id": "507f1f77bcf86cd799439013",
    "systemDistance": 23.8,
    "manualDistance": 25.5,
    "distanceRate": 8,
    "systemAmount": 190.4,
    "manualAmount": 204,
    "endTime": "2025-11-15T10:45:00Z"
  },
  "expense": {
    "id": "507f1f77bcf86cd799439014",
    "type": "journey",
    "status": "pending"
  }
}
```

---

### **Expense Management**

#### **POST `/expenses`** (User)
Create non-journey expense.

**Request:**
```json
{
  "type": "food",
  "description": "Client lunch at hotel",
  "amount": 1200,
  "date": "2025-11-15",
  "attachments": [
    "https://res.cloudinary.com/.../receipt.pdf"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "expense": {
    "id": "507f1f77bcf86cd799439015",
    "type": "food",
    "amount": 1200,
    "status": "pending",
    "createdAt": "2025-11-15T13:20:00Z"
  }
}
```

---

#### **GET `/expenses`** (User/Admin)
List expenses with filters.

**Query Params:**
```
?userId=507f1f77bcf86cd799439012
&status=pending
&dateFrom=2025-11-01
&dateTo=2025-11-30
&varianceMin=10
&varianceMax=20
&page=1
&limit=20
```

**Response:**
```json
{
  "success": true,
  "expenses": [
    {
      "id": "507f1f77bcf86cd799439014",
      "user": {
        "id": "507f1f77bcf86cd799439012",
        "name": "Jane Smith"
      },
      "type": "journey",
      "systemAmount": 190.4,
      "manualAmount": 204,
      "variance": 7.14,
      "status": "pending",
      "date": "2025-11-15",
      "attachments": 1
    }
  ],
  "pagination": {
    "total": 12,
    "page": 1,
    "pages": 1
  }
}
```

---

#### **POST `/expenses/:id/approve`** (Admin)
Approve expense with optional override.

**Request:**
```json
{
  "approvedOption": 2,
  "adminDistance": null,
  "adminNotes": "Approved manual entry, seems reasonable"
}
```

**`approvedOption` values:**
- `1`: System distance
- `2`: Manual distance
- `3`: Admin distance (requires `adminDistance` field)

**Response:**
```json
{
  "success": true,
  "expense": {
    "id": "507f1f77bcf86cd799439014",
    "status": "approved",
    "approvedAmount": 204,
    "approvedBy": "507f1f77bcf86cd799439010",
    "approvalDate": "2025-11-15T14:30:00Z"
  },
  "userBalance": 3296
}
```

---

#### **POST `/expenses/bulk-approve`** (Admin)
Bulk approve expenses matching criteria.

**Request:**
```json
{
  "expenseIds": [
    "507f1f77bcf86cd799439014",
    "507f1f77bcf86cd799439016",
    "507f1f77bcf86cd799439018"
  ],
  "approvedOption": 1
}
```

**Response:**
```json
{
  "success": true,
  "approved": 3,
  "failed": 0,
  "results": [...]
}
```

---

### **File Upload**

#### **POST `/uploads`**
Upload file to Cloudinary.

**Request:** `multipart/form-data`
```
file: (binary)
type: "proof" | "advance_proof"
```

**Response:**
```json
{
  "success": true,
  "url": "https://res.cloudinary.com/demo/image/upload/v1234567890/proofs/xyz.jpg",
  "filename": "client_receipt.jpg",
  "size": 245678,
  "type": "image/jpeg"
}
```

---

### **Advance Management**

#### **POST `/advances`** (Admin)
Add advance payment for employee.

**Request:**
```json
{
  "userId": "507f1f77bcf86cd799439012",
  "amount": 5000,
  "proofUrl": "https://res.cloudinary.com/.../payment.pdf",
  "notes": "November advance payment"
}
```

**Response:**
```json
{
  "success": true,
  "advance": {
    "id": "507f1f77bcf86cd799439020",
    "amount": 5000,
    "date": "2025-11-15"
  },
  "newBalance": 8296
}
```

---

## 🗃️ Database Schema

### **Users Collection**
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (bcrypt hashed, required),
  role: String (enum: ['admin', 'user'], default: 'user'),
  name: String (required),
  employeeId: String (unique, required),
  bankDetails: {
    accountNumber: String,
    ifsc: String,
    bankName: String
  },
  upiId: String,
  advanceBalance: Number (default: 0),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `email`: unique
- `employeeId`: unique
- `role`: non-unique

---

### **Expenses Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  date: Date (required),
  type: String (enum: ['journey', 'food', 'accessories', 'other'], required),
  
  // Journey-specific fields
  journeyId: ObjectId (ref: 'Journey'),
  journeyStart: {
    lat: Number,
    lng: Number,
    address: String,
    timestamp: Date
  },
  journeyEnd: {
    lat: Number,
    lng: Number,
    address: String,
    timestamp: Date
  },
  systemDistance: Number (km),
  manualDistance: Number (km),
  adminDistance: Number (km),
  distanceRate: Number (INR per km),
  
  // General expense fields
  description: String,
  amount: Number (for non-journey),
  category: String,
  
  // Attachments
  attachments: [{
    url: String,
    type: String (image/pdf/word),
    filename: String,
    size: Number,
    uploadedAt: Date
  }],
  
  // Status tracking
  status: String (enum: ['pending', 'approved', 'rejected'], default: 'pending'),
  gpsOffline: Boolean (default: false),
  
  // Approval fields
  approvedAmount: Number,
  approvedOption: Number (1/2/3),
  approvedBy: ObjectId (ref: 'User'),
  approvalDate: Date,
  adminNotes: String,
  rejectionReason: String,
  
  // Timestamps
  submittedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `userId + date`: compound
- `status`: non-unique
- `type`: non-unique
- `createdAt`: descending

---

### **Journeys Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  startCoordinates: {
    lat: Number,
    lng: Number
  },
  endCoordinates: {
    lat: Number,
    lng: Number
  },
  startAddress: String,
  endAddress: String,
  startTime: Date,
  endTime: Date,
  status: String (enum: ['active', 'completed'], default: 'active'),
  gpsOffline: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

---

### **Advances Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  amount: Number (required),
  date: Date (required),
  proofUrl: String,
  notes: String,
  addedBy: ObjectId (ref: 'User', required),
  createdAt: Date
}
```

**Indexes:**
- `userId + date`: compound

---

### **MonthLocks Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  month: Number (1-12, required),
  year: Number (required),
  closedBy: ObjectId (ref: 'User', required),
  closedAt: Date (required)
}
```

**Indexes:**
- `userId + month + year`: unique compound

---

### **Audits Collection**
```javascript
{
  _id: ObjectId,
  action: String (required), // e.g., "EXPENSE_APPROVED"
  performedBy: ObjectId (ref: 'User', required),
  targetUser: ObjectId (ref: 'User'),
  targetExpense: ObjectId (ref: 'Expense'),
  changes: Object, // Before/after snapshot
  reason: String,
  timestamp: Date (required)
}
```

**Indexes:**
- `performedBy + timestamp`: compound
- `targetUser`: non-unique

---

## 🧮 Business Logic

### **Distance Calculation**
```javascript
// Google Maps Distance Matrix API
const calculateSystemDistance = async (origin, destination) => {
  const response = await axios.get(
    `https://maps.googleapis.com/maps/api/distancematrix/json`,
    {
      params: {
        origins: `${origin.lat},${origin.lng}`,
        destinations: `${destination.lat},${destination.lng}`,
        key: process.env.GOOGLE_MAPS_API_KEY,
        mode: 'driving'
      }
    }
  );
  
  const distanceInMeters = response.data.rows[0].elements[0].distance.value;
  const distanceInKm = distanceInMeters / 1000;
  return distanceInKm;
};

// Cost calculation
const cost = distance * distanceRate;
```

---

### **Variance Calculation**
```javascript
const calculateVariance = (systemDistance, manualDistance) => {
  if (!systemDistance || systemDistance === 0) return 0;
  
  const difference = Math.abs(manualDistance - systemDistance);
  const variance = (difference / systemDistance) * 100;
  
  return Math.round(variance * 100) / 100; // 2 decimal places
};

// Variance categories
const getVarianceCategory = (variance) => {
  if (variance <= 10) return 'low'; // Green
  if (variance <= 20) return 'medium'; // Yellow
  return 'high'; // Red
};
```

---

### **Balance Calculation**
```javascript
const calculateBalance = async (userId) => {
  // Get all advances
  const advances = await Advance.find({ userId }).select('amount');
  const totalAdvances = advances.reduce((sum, adv) => sum + adv.amount, 0);
  
  // Get all approved expenses
  const expenses = await Expense.find({ 
    userId, 
    status: 'approved' 
  }).select('approvedAmount');
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.approvedAmount, 0);
  
  // Balance = Advances - Approved Expenses
  const balance = totalAdvances - totalExpenses;
  
  return balance;
};
```

---

### **Month Lock Enforcement**
```javascript
const canApproveExpense = async (expense) => {
  const expenseMonth = expense.date.getMonth() + 1;
  const expenseYear = expense.date.getFullYear();
  
  // Check if month is locked
  const lock = await MonthLock.findOne({
    userId: expense.userId,
    month: expenseMonth,
    year: expenseYear
  });
  
  if (lock) {
    throw new Error('Cannot approve expenses for a closed month');
  }
  
  // Check if previous month is closed (if current month > 1)
  if (expenseMonth > 1) {
    const prevLock = await MonthLock.findOne({
      userId: expense.userId,
      month: expenseMonth - 1,
      year: expenseYear
    });
    
    if (!prevLock) {
      throw new Error('Previous month must be closed first');
    }
  }
  
  return true;
};
```

---

## 🔒 Security Implementation

### **Password Hashing**
```javascript
const bcrypt = require('bcrypt');

// On registration/password change
const hashedPassword = await bcrypt.hash(plainPassword, 10);

// On login
const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
```

---

### **JWT Generation**
```javascript
const jwt = require('jsonwebtoken');

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { 
      id: user._id, 
      email: user.email, 
      role: user.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
  
  const refreshToken = jwt.sign(
    { 
      id: user._id, 
      type: 'refresh' 
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  
  return { accessToken, refreshToken };
};
```

---

### **Auth Middleware**
```javascript
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token' 
    });
  }
};

// Admin-only middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  next();
};
```

---

### **Input Validation**
```javascript
const Joi = require('joi');

const expenseSchema = Joi.object({
  type: Joi.string().valid('journey', 'food', 'accessories', 'other').required(),
  description: Joi.string().max(500),
  amount: Joi.number().min(0).when('type', {
    is: Joi.not('journey'),
    then: Joi.required()
  }),
  date: Joi.date().max('now').required(),
  manualDistance: Joi.number().min(0).max(5000),
  attachments: Joi.array().items(Joi.string().uri())
});

// Usage
const validateExpense = (req, res, next) => {
  const { error } = expenseSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ 
      success: false, 
      message: error.details[0].message 
    });
  }
  next();
};
```

---

### **Rate Limiting**
```javascript
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
});

app.use('/api/', apiLimiter);
```

---

### **File Upload Security**
```javascript
const multer = require('multer');

const allowedTypes = [
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter
});
```

---

## 📁 File Upload Strategy

### **Compression (Client-Side)**
```javascript
// React Native - Image compression
import * as ImageManipulator from 'expo-image-manipulator';

const compressImage = async (uri) => {
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1200 } }],
    { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
  );
  return manipResult.uri;
};
```

### **Upload Flow**
```javascript
// Server-side upload to Cloudinary
const cloudinary = require('cloudinary').v2;

const uploadToCloudinary = async (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'fieldx/proofs',
        resource_type: 'auto',
        transformation: [
          { quality: 'auto' },
          { fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    
    uploadStream.end(file.buffer);
  });
};
```

### **Storage Structure**
```
Cloudinary Folders:
├── fieldx/
│   ├── proofs/
│   │   ├── 2025/
│   │   │   ├── 11/
│   │   │   │   ├── user_123_expense_456.jpg
│   │   │   │   └── user_123_expense_457.pdf
│   └── advances/
│       └── 2025/
│           └── 11/
│               └── payment_proof_789.pdf
```

---

## 📍 GPS & Location Services

### **Android Permissions (React Native)**
```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

### **Location Request (Expo)**
```javascript
import * as Location from 'expo-location';

const getCurrentLocation = async () => {
  // Request permission
  const { status } = await Location.requestForegroundPermissionsAsync();
  
  if (status !== 'granted') {
    return {
      error: true,
      gpsOffline: true,
      message: 'GPS Turned Off'
    };
  }
  
  // Check if GPS is enabled
  const isEnabled = await Location.hasServicesEnabledAsync();
  
  if (!isEnabled) {
    return {
      error: true,
      gpsOffline: true,
      message: 'GPS Turned Off'
    };
  }
  
  // Get location
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High
  });
  
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
    timestamp: location.timestamp,
    gpsOffline: false
  };
};
```

### **GPS Validation (Server)**
```javascript
const isValidCoordinates = (lat, lng) => {
  // Check if coordinates are valid
  if (lat === 0 && lng === 0) return false;
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;
  
  // Check if coordinates are in India (optional)
  // India bounds: lat 8-35, lng 68-97
  if (lat < 8 || lat > 35) return false;
  if (lng < 68 || lng > 97) return false;
  
  return true;
};
```

---

## 📴 Offline Functionality

### **Queue Structure (AsyncStorage)**
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = '@fieldx:offline_queue';

// Add to queue
const queueExpense = async (expense) => {
  const queue = await getQueue();
  queue.push({
    id: Date.now().toString(),
    expense,
    timestamp: new Date().toISOString(),
    retries: 0
  });
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

// Get queue
const getQueue = async () => {
  const data = await AsyncStorage.getItem(QUEUE_KEY);
  return data ? JSON.parse(data) : [];
};

// Process queue
const processQueue = async () => {
  const queue = await getQueue();
  const pending = [];
  
  for (const item of queue) {
    try {
      await api.post('/expenses', item.expense);
      // Success - don't add back to queue
    } catch (error) {
      if (item.retries < 3) {
        pending.push({ ...item, retries: item.retries + 1 });
      }
    }
  }
  
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(pending));
};
```

### **Network Detection**
```javascript
import NetInfo from '@react-native-community/netinfo';

const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);
  
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected && state.isInternetReachable);
      
      if (state.isConnected) {
        processQueue(); // Sync when back online
      }
    });
    
    return () => unsubscribe();
  }, []);
  
  return isOnline;
};
```

---

## 🧮 Calculation Engine

### **Journey Cost Calculation**
```javascript
const calculateJourneyCost = (journey, expense) => {
  const rate = expense.distanceRate || 8; // Default ₹8/km
  
  return {
    systemCost: journey.systemDistance * rate,
    manualCost: expense.manualDistance 
      ? expense.manualDistance * rate 
      : null,
    adminCost: expense.adminDistance 
      ? expense.adminDistance * rate 
      : null
  };
};
```

### **Final Amount Determination**
```javascript
const getFinalAmount = (expense) => {
  switch (expense.approvedOption) {
    case 1:
      return expense.systemDistance * expense.distanceRate;
    case 2:
      return expense.manualDistance * expense.distanceRate;
    case 3:
      return expense.adminDistance * expense.distanceRate;
    default:
      return expense.amount || 0;
  }
};
```

### **Monthly Summary**
```javascript
const getMonthSummary = async (userId, month, year) => {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  const expenses = await Expense.find({
    userId,
    date: { $gte: startDate, $lte: endDate }
  });
  
  const summary = {
    totalExpenses: expenses.length,
    pending: expenses.filter(e => e.status === 'pending').length,
    approved: expenses.filter(e => e.status === 'approved').length,
    rejected: expenses.filter(e => e.status === 'rejected').length,
    totalAmount: expenses
      .filter(e => e.status === 'approved')
      .reduce((sum, e) => sum + e.approvedAmount, 0),
    byCategory: {
      journey: expenses.filter(e => e.type === 'journey').length,
      food: expenses.filter(e => e.type === 'food').length,
      accessories: expenses.filter(e => e.type === 'accessories').length,
      other: expenses.filter(e => e.type === 'other').length
    }
  };
  
  return summary;
};
```

---

## 🎨 UI/UX Specifications

### **Color Scheme**
```javascript
const colors = {
  primary: '#2563eb', // Blue
  secondary: '#0ea5e9', // Sky blue
  success: '#10b981', // Green
  warning: '#f59e0b', // Amber
  danger: '#ef4444', // Red
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    500: '#6b7280',
    700: '#374151',
    900: '#111827'
  }
};
```

### **Status Badges**
```javascript
// Expense status
pending: 'bg-yellow-100 text-yellow-800'
approved: 'bg-green-100 text-green-800'
rejected: 'bg-red-100 text-red-800'

// Variance status
low: 'bg-green-100 text-green-800' // ≤10%
medium: 'bg-yellow-100 text-yellow-800' // 10-20%
high: 'bg-red-100 text-red-800' // >20%

// GPS status
online: 'bg-blue-100 text-blue-800'
offline: 'bg-gray-100 text-gray-800'
```

### **Typography**
```javascript
// Headings
h1: 'text-3xl font-bold'
h2: 'text-2xl font-semibold'
h3: 'text-xl font-semibold'
h4: 'text-lg font-medium'

// Body
body: 'text-base'
small: 'text-sm'
tiny: 'text-xs'
```

### **Responsive Breakpoints**
```javascript
sm: '640px',
md: '768px',
lg: '1024px',
xl: '1280px',
'2xl': '1536px'
```

---

## 🚀 Deployment Architecture

### **VPS Setup (Ubuntu 22.04)**

#### **1. Initial Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Install Node.js (for PM2 alternative)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Nginx
sudo apt install nginx -y

# Install Certbot
sudo apt install certbot python3-certbot-nginx -y
```

#### **2. Directory Structure**
```
/var/www/fieldx/
├── docker-compose.yml
├── .env
├── nginx/
│   └── nginx.conf
├── backend/
│   └── (server code)
└── frontend/
    └── (web build)
```

#### **3. Docker Compose Configuration**
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    container_name: fieldx_mongo
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"
    networks:
      - fieldx_network

  backend:
    build: ./backend
    container_name: fieldx_backend
    restart: always
    env_file:
      - .env
    depends_on:
      - mongodb
    ports:
      - "5000:5000"
    networks:
      - fieldx_network

  nginx:
    image: nginx:alpine
    container_name: fieldx_nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./frontend/dist:/usr/share/nginx/html
      - /etc/letsencrypt:/etc/letsencrypt
    depends_on:
      - backend
    networks:
      - fieldx_network

volumes:
  mongo_data:

networks:
  fieldx_network:
    driver: bridge
```

#### **4. Nginx Configuration**
```nginx
upstream backend {
    server backend:5000;
}

server {
    listen 80;
    server_name your-domain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL certificates
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # API proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    # Frontend static files
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
}
```

#### **5. SSL Certificate Setup**
```bash
sudo certbot --nginx -d your-domain.com
```

#### **6. Deploy Command**
```bash
cd /var/www/fieldx
docker-compose up -d --build
```

---

### **Continuous Deployment (Optional)**

#### **GitHub Actions Workflow**
```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to VPS
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/fieldx
            git pull origin main
            docker-compose up -d --build
```

---

## 🔍 Monitoring & Logging

### **Application Logging**
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

### **Health Check Endpoint**
```javascript
app.get('/health', async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ 
      status: 'healthy', 
      database: 'connected',
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'unhealthy', 
      database: 'disconnected' 
    });
  }
});
```

---

## 📚 Additional Resources

### **Useful Links**
- Google Maps Distance Matrix API: https://developers.google.com/maps/documentation/distance-matrix
- Cloudinary Documentation: https://cloudinary.com/documentation
- Expo Location: https://docs.expo.dev/versions/latest/sdk/location/
- shadcn/ui Components: https://ui.shadcn.com/
- Electron Documentation: https://www.electronjs.org/docs

### **Community Support**
- React Native Discord: https://discord.gg/react-native
- Node.js Discord: https://discord.gg/nodejs
- Stack Overflow tags: `react-native`, `express`, `mongodb`, `electron`

---

**This INFO.md provides comprehensive technical details for the FieldX system. Refer to README.md for quick start and TARGET.md for implementation roadmap.**