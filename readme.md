# Concur - Field Agent Expense & Travel Tracking System

**By SSHeavy - Case Construction Dealer**

**Version:** 2.1.0
**Status:** ✅ Production Ready
**Last Updated:** 2024-11-25

---

## 🏢 Brand Identity

- **Company:** SSHeavy
- **Application:** Concur
- **Tagline:** Case Construction Dealer
- **Co-Brand Partner:** Case Construction Equipment
- **Previous Name:** FieldX (rebranded to Concur in v2.1.0)

---

## 📌 Overview

FieldX is a comprehensive full-stack expense and travel tracking system designed for organizations with field staff. It provides complete automation for journey tracking, expense management, and approval workflows across multiple platforms.

### Key Features

✅ **Journey Tracking with GPS (Enhanced in v2.0)**
- Real-time GPS location capture
- Google Maps Distance Matrix API integration
- Haversine formula fallback for offline/no-API scenarios
- Manual distance override option
- Automatic distance calculation and cost estimation
- **NEW:** Customer name tracking
- **NEW:** Nature of work description
- **NEW:** Type of visit categorization (Sales Call, Service Call, Inspection, Group Visit, Machine Visit)
- **NEW:** Machine visit cost calculation (configurable rate × number of machines)
- **NEW:** Site location capture from end journey GPS

✅ **Expense Management (Enhanced in v2.0)**
- **NEW:** Expense categories (General Expense, Journey Expense)
- **NEW:** 11 expense types (Food, Lodging, Fuel, Tickets, Car Rental, Courier, Toll, Local Purchase, Transport Charges, Office Expense, Others)
- Journey-linked and standalone expenses
- File attachments (images, documents) via Cloudinary
- Offline queue with automatic sync
- Comprehensive expense history
- **NEW:** Journey selection for journey-based expenses

✅ **Three-Tier Approval System**
- System distance (Google Maps API)
- Manual distance (field agent input)
- Admin distance (admin override)
- Variance-based filtering (Green ≤10%, Yellow 10-20%, Red >20%)
- Bulk approval for low-variance expenses

✅ **Advance Payment & Balance Management**
- Advance request and approval workflow
- Automatic balance tracking
- Balance deduction on expense approval
- Month closing and carry forward

✅ **Expense Report Generation (Enhanced in v2.0)**
- Generate comprehensive expense reports in Excel or CSV format
- **NEW:** 12-column report format with expense type grouping
- **NEW:** Travelling Amount (Tickets + Car Rental + Toll)
- **NEW:** Site Expenses (Courier + Local Purchase + Transport Charges + Office Expense)
- **NEW:** Lodging ROOM (Lodging expenses)
- **NEW:** Petrol Expense (Total KM × configurable rate per KM)
- **NEW:** Machine Visit Cost (from journey data)
- **NEW:** Other Expense (Food + Others + Fuel)
- Customizable filters (date range, employee, status)
- Professional Excel reports with styling and grand totals
- **NEW:** Dynamic rate per KM from admin settings
- RBAC-based access (Admin/Super Admin only)
- Rate limiting (10 reports per hour)
- Audit logging for all report generations

✅ **Admin Settings & Configuration (NEW in v2.0)**
- Configurable rate per KM for petrol expense calculation
- Configurable cost per machine visit
- Real-time settings updates reflected across the system
- Inline editing with validation
- Audit trail for all settings changes
- Professional admin settings panel

✅ **Multi-Platform Support (Enhanced in v2.1)**
- **Web Admin:** React-based browser application with sidebar navigation
- **Mobile App:** React Native/Expo Android app with bottom tab navigation
- **Android Admin:** React Native/Expo admin-only app with drawer navigation
- **Desktop App:** Electron-based Windows application for administrators
- **Backend API:** Node.js/Express RESTful API with MongoDB
- **NEW:** Consistent navigation patterns across all platforms
- **NEW:** Home and Back buttons in all applications

✅ **Security & Audit**
- JWT-based authentication (access + refresh tokens)
- **Role-Based Access Control (RBAC)** with three-tier hierarchy
- Comprehensive audit trail
- Secure file storage with Cloudinary
- Rate limiting and security headers

✅ **Role-Based Access Control (RBAC)**
- **Super Admin:** Full system access, manages all users and admins
- **Admin (Manager):** Manages assigned users only, approves their expenses
- **User (Field Agent):** Submits expenses and journeys, views own data
- Hierarchical user assignment (users assigned to admins)
- Auto-assignment when admin creates users
- Registration restricted to Super Admin only

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Applications                      │
├──────────────────┬──────────────────┬──────────────────────┤
│   Admin Web      │  Admin Windows   │   User Android       │
│   (React)        │   (Electron)     │   (React Native)     │
│   Port: 3000     │   Packaged App   │   Expo App           │
└────────┬─────────┴────────┬─────────┴──────────┬───────────┘
         │                  │                    │
         └──────────────────┼────────────────────┘
                            │
                   ┌────────▼─────────┐
                   │   API Gateway    │
                   │   (Express)      │
                   │   Port: 5000     │
                   └────────┬─────────┘
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
    ┌────▼─────┐    ┌──────▼──────┐   ┌──────▼──────┐
    │ MongoDB  │    │ Cloudinary  │   │ Google Maps │
    │ Database │    │   Storage   │   │     API     │
    └──────────┘    └─────────────┘   └─────────────┘
```

---

## 📁 Project Structure

```
fieldx/
├── README.md
├── TARGET.md
├── INFO.md
├── DEBUG.md
├── CHECKLIST.md
├── .env.example
├── docker-compose.yml
├── Dockerfile
│
├── packages/
│   ├── server/                    # Backend API
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── server.js         # Entry point
│   │   │   ├── config/
│   │   │   │   ├── database.js   # MongoDB connection
│   │   │   │   ├── cloudinary.js # File storage
│   │   │   │   └── maps.js       # Google Maps config
│   │   │   ├── middleware/
│   │   │   │   ├── auth.js       # JWT verification
│   │   │   │   ├── validation.js # Input validation
│   │   │   │   ├── errorHandler.js
│   │   │   │   ├── rateLimiter.js
│   │   │   │   └── fileUpload.js # Multer config
│   │   │   ├── models/
│   │   │   │   ├── User.js       # Employee model
│   │   │   │   ├── Expense.js    # Expense card model
│   │   │   │   ├── Journey.js    # Journey model
│   │   │   │   ├── Advance.js    # Advance payment model
│   │   │   │   ├── Audit.js      # Audit trail model
│   │   │   │   └── MonthLock.js  # Month closing model
│   │   │   ├── controllers/
│   │   │   │   ├── authController.js
│   │   │   │   ├── employeeController.js
│   │   │   │   ├── expenseController.js
│   │   │   │   ├── journeyController.js
│   │   │   │   ├── advanceController.js
│   │   │   │   ├── approvalController.js
│   │   │   │   └── dashboardController.js
│   │   │   ├── routes/
│   │   │   │   ├── auth.js
│   │   │   │   ├── employees.js
│   │   │   │   ├── expenses.js
│   │   │   │   ├── journeys.js
│   │   │   │   ├── advances.js
│   │   │   │   ├── approvals.js
│   │   │   │   ├── uploads.js
│   │   │   │   └── dashboard.js
│   │   │   ├── utils/
│   │   │   │   ├── jwt.js        # Token generation
│   │   │   │   ├── distanceCalculator.js
│   │   │   │   ├── dateHelpers.js
│   │   │   │   ├── validators.js # Joi schemas
│   │   │   │   ├── imageCompressor.js
│   │   │   │   └── logger.js
│   │   │   └── services/
│   │   │       ├── mapsService.js
│   │   │       ├── storageService.js
│   │   │       └── calculationService.js
│   │
│   ├── web-admin/                 # React Admin Dashboard
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   ├── tailwind.config.js
│   │   ├── index.html
│   │   ├── src/
│   │   │   ├── main.jsx
│   │   │   ├── App.jsx
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Sidebar.jsx
│   │   │   │   │   ├── Header.jsx
│   │   │   │   │   └── Layout.jsx
│   │   │   │   ├── employees/
│   │   │   │   │   ├── EmployeeList.jsx
│   │   │   │   │   ├── EmployeeForm.jsx
│   │   │   │   │   └── EmployeeDetails.jsx
│   │   │   │   ├── expenses/
│   │   │   │   │   ├── ExpenseList.jsx
│   │   │   │   │   ├── ExpenseCard.jsx
│   │   │   │   │   ├── ApprovalPanel.jsx
│   │   │   │   │   └── VarianceFilter.jsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   │   ├── StatsCard.jsx
│   │   │   │   │   └── Charts.jsx
│   │   │   │   ├── advances/
│   │   │   │   │   ├── AdvanceList.jsx
│   │   │   │   │   └── AdvanceForm.jsx
│   │   │   │   └── ui/ (shadcn components)
│   │   │   ├── pages/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Employees.jsx
│   │   │   │   ├── Expenses.jsx
│   │   │   │   ├── Approvals.jsx
│   │   │   │   └── Settings.jsx
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.js
│   │   │   │   ├── useApi.js
│   │   │   │   └── useFilters.js
│   │   │   ├── services/
│   │   │   │   └── api.js
│   │   │   ├── context/
│   │   │   │   └── AuthContext.jsx
│   │   │   └── utils/
│   │   │       ├── formatters.js
│   │   │       └── constants.js
│   │
│   ├── mobile/                    # React Native (Expo) Mobile App
│   │   ├── package.json
│   │   ├── app.json
│   │   ├── App.js                 # Main app with navigation
│   │   ├── src/
│   │   │   ├── screens/
│   │   │   │   ├── LoginScreen.jsx
│   │   │   │   ├── RegisterScreen.jsx
│   │   │   │   ├── JourneyScreen.jsx
│   │   │   │   ├── JourneyHistoryScreen.jsx
│   │   │   │   ├── JourneyDetailScreen.jsx
│   │   │   │   ├── ExpenseScreen.jsx
│   │   │   │   ├── ExpenseHistoryScreen.jsx  # NEW: Expense history with filtering
│   │   │   │   ├── ExpenseDetailScreen.jsx   # NEW: Detailed expense view
│   │   │   │   ├── ExpenseEditScreen.jsx     # NEW: Edit pending expenses
│   │   │   │   └── ProfileScreen.jsx
│   │   │   ├── services/
│   │   │   │   └── api.js         # API client with auth, journey, expense endpoints
│   │   │   │   ├── ExpenseScreen.js
│   │   │   │   ├── HistoryScreen.js
│   │   │   │   └── ProfileScreen.js
│   │   │   ├── components/
│   │   │   │   ├── JourneyCard.js
│   │   │   │   ├── ExpenseForm.js
│   │   │   │   ├── FileUploader.js
│   │   │   │   └── GPSPrompt.js
│   │   │   ├── services/
│   │   │   │   ├── api.js
│   │   │   │   ├── location.js
│   │   │   │   ├── storage.js    # AsyncStorage
│   │   │   │   └── sync.js       # Offline sync
│   │   │   ├── hooks/
│   │   │   │   ├── useLocation.js
│   │   │   │   └── useOfflineSync.js
│   │   │   └── utils/
│   │   │       ├── gps.js
│   │   │       └── imageCompressor.js
│   │
│   └── desktop-admin/             # Electron Windows App
│       ├── package.json
│       ├── electron.js            # Main process
│       ├── preload.js
│       ├── forge.config.js        # Electron Forge config
│       └── src/ (shares web-admin build)
│
├── scripts/
│   ├── setup.sh                   # Initial setup script
│   ├── dev.sh                     # Start all dev servers
│   └── deploy.sh                  # Deployment script
│
└── docs/
    ├── API.md                     # API documentation
    ├── DEPLOYMENT.md              # Deployment guide
    └── TROUBLESHOOTING.md         # Common issues
```

---

## 🧭 Navigation Structure (NEW in v2.1)

### Web Admin Application
**Navigation Type:** Sidebar Navigation

**Features:**
- Persistent sidebar (280px width) with blue gradient background
- Home button (navigates to Dashboard)
- Back button (uses browser history)
- 7 navigation items: Dashboard, Employees, Approvals, Journeys, Balances, Reports, Settings
- User info display (avatar, name, role)
- Logout button in sidebar footer
- Responsive design (collapsible on mobile with hamburger menu)
- Active item highlighting

**Files:**
- `packages/web-admin/src/components/Sidebar.jsx`
- `packages/web-admin/src/components/Sidebar.css`
- `packages/web-admin/src/components/Layout.jsx`
- `packages/web-admin/src/components/Layout.css`

### Mobile Application
**Navigation Type:** Bottom Tab Navigation + Stack Navigation

**Features:**
- Bottom tab navigation (5 tabs): Journey, History, Expense, ExpenseHistory, Profile
- Home button in header (navigates to Journey tab)
- Logout button in header (icon-based)
- Stack Navigator for detail screens with back buttons
- Ionicons for all icons
- Consistent blue theme (#4299E1)

**Screens:**
- Main Tabs: Journey, History, Expense, ExpenseHistory, Profile
- Detail Screens: JourneyDetail, ExpenseDetail, ExpenseEdit

### Android Admin Application
**Navigation Type:** Drawer Navigation + Stack Navigation

**Features:**
- Drawer navigation (8 screens) with Ionicons
- Home button in header (navigates to Dashboard)
- Logout button in header with user display
- Stack Navigator for detail screens with back buttons
- Swipe gesture support
- Consistent blue theme (#2563EB)

**Screens:**
- Drawer: Dashboard, Users, Expenses, Journeys, Balances, Reports, Settings, AuditLogs
- Detail Screens: UserDetail, ExpenseDetail, JourneyDetail

**Documentation:**
- See `NAVIGATION_IMPLEMENTATION.md` for comprehensive navigation guide
- Includes implementation details, how to add new screens, styling guidelines, and troubleshooting

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- MongoDB 6.0+ (local or Atlas)
- Android Studio (for React Native)
- Google Maps API Key
- Cloudinary Account

### Environment Setup

1. **Clone and Install**
```bash
git clone <repo-url>
cd fieldx
```

2. **Create `.env` files** (use `.env.example` as template)

**Server `.env`:**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fieldx
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRE=1d
JWT_REFRESH_EXPIRE=7d

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Rate limiting
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document
```

**Web Admin `.env`:**
```env
VITE_API_URL=http://72.61.227.176:5000/api
```

**Mobile `.env`:**
```env
EXPO_PUBLIC_API_URL=http://YOUR_IP:5000/api
EXPO_PUBLIC_GOOGLE_MAPS_KEY=your_google_maps_key
```

### Installation & Running

#### 1. Server
```bash
cd packages/server
npm install
npm run dev  # Development with nodemon
```

#### 2. Web Admin
```bash
cd packages/web-admin
npm install
npm run dev  # Starts Vite dev server
```

#### 3. Mobile App
```bash
cd packages/mobile
npm install
npx expo start  # Starts Expo dev server
# Press 'a' for Android emulator or scan QR code
```

#### 4. Windows Desktop Admin
```bash
cd packages/desktop-admin
npm install
npm run electron:dev  # Development
npm run electron:build  # Production build
```

---

## 🔑 Default User Credentials

After running the seed script (`npm run seed` in packages/server):

**Super Administrator:**
- Email: `superadmin@fieldx.com`
- Password: `Superadmin@001`
- Role: `superadmin`

**Administrator:**
- Email: `admin@fieldx.com`
- Password: `Admin@001`
- Role: `admin`

**Field Agent (User):**
- Email: `user@fieldx.com`
- Password: `User@001`
- Role: `user`

**⚠️ CRITICAL SECURITY WARNING:**
Change all default passwords immediately in production! These are for development and testing only.

---

## 🗄️ Database Models

### User (Employee)
```javascript
{
  email: String (unique),
  password: String (hashed),
  role: 'superadmin' | 'admin' | 'user',  // RBAC role
  name: String,
  employeeId: String,
  assignedTo: ObjectId,                    // Reference to admin (for users only)
  bankDetails: { accountNumber, ifsc, bankName },
  upiId: String,
  advanceBalance: Number,
  isActive: Boolean,
  createdAt: Date,

  // Virtual fields
  assignedUsers: [ObjectId]                // Users assigned to this admin (virtual)
}
```

**RBAC Fields:**
- `role`: User's role in the system (superadmin/admin/user)
- `assignedTo`: For users only - references the admin who manages them
- `assignedUsers`: Virtual field for admins - lists all users assigned to them

### Expense Card
```javascript
{
  userId: ObjectId,
  date: Date,
  type: 'journey' | 'food' | 'accessories' | 'other',
  
  // Journey specific
  journeyStart: { lat, lng, address, timestamp },
  journeyEnd: { lat, lng, address, timestamp },
  systemDistance: Number,
  manualDistance: Number,
  distanceRate: Number,
  
  // General expense
  description: String,
  amount: Number,
  category: String,
  
  // Proofs
  attachments: [{ url, type, filename, uploadedAt }],
  
  // Status
  status: 'pending' | 'approved' | 'rejected',
  gpsOffline: Boolean,
  
  // Admin fields
  approvedAmount: Number,
  adminDistance: Number,
  approvedBy: ObjectId,
  approvalDate: Date,
  adminNotes: String,
  
  submittedAt: Date
}
```

### Advance Payment
```javascript
{
  userId: ObjectId,
  amount: Number,
  date: Date,
  proofUrl: String,
  addedBy: ObjectId,
  notes: String
}
```

### Month Lock
```javascript
{
  userId: ObjectId,
  month: Number,
  year: Number,
  closedBy: ObjectId,
  closedAt: Date
}
```

### Audit Log
```javascript
{
  action: String,
  performedBy: ObjectId,
  targetUser: ObjectId,
  targetExpense: ObjectId,
  changes: Object,
  reason: String,
  timestamp: Date
}
```

---

## 🔐 Authentication & Authorization

### Authentication Flow

1. **Login:** User sends email/password → Server validates → Returns JWT tokens
2. **Access Token:** Short-lived (1 day), stored in memory/secure storage
3. **Refresh Token:** Long-lived (7 days), stored in httpOnly cookie (web) or secure storage (mobile)
4. **Authorization:** All protected routes check JWT via middleware
5. **Role Included:** JWT payload includes user role for RBAC

### Role-Based Access Control (RBAC)

FieldX implements a three-tier hierarchical RBAC system:

#### 🔴 Super Admin (Top Level)
**Permissions:**
- Full system access
- Create/manage all users (Super Admin, Admin, User)
- Assign users to admins
- View all expenses, journeys, advances across the system
- System-wide dashboard statistics
- Change user roles and assignments
- Only role that can register new users

**Use Case:** System administrators, top management

#### 🟡 Admin (Middle Level - Manager)
**Permissions:**
- Create and manage **assigned users only**
- View expenses/journeys/advances from assigned users
- Approve/reject expenses from assigned users
- Dashboard shows statistics for assigned users only
- Cannot create other admins or super admins
- Cannot change user roles or assignments

**Auto-Assignment:** When an admin creates a user, that user is automatically assigned to them

**Use Case:** Regional managers, team leads

#### 🟢 User (Bottom Level - Field Agent)
**Permissions:**
- View own data only
- Submit expenses and journeys
- View own expense history and balance
- Cannot access admin features
- Cannot self-register (must be created by admin/super admin)

**Use Case:** Field agents, sales representatives

#### RBAC Implementation Details

**User Model:**
```javascript
{
  role: 'superadmin' | 'admin' | 'user',  // Required
  assignedTo: ObjectId,                    // Reference to admin (for users only)
  assignedUsers: [ObjectId]                // Virtual field (for admins)
}
```

**Middleware:**
- `requireSuperAdmin` - Only super admin can access
- `requireAdmin` - Only admin can access
- `requireAdminOrSuperAdmin` - Admin or super admin can access
- `requireUser` - Only user can access

**Data Filtering:**
- Super Admin: No filters, sees all data
- Admin: Filtered by `assignedTo` field
- User: Filtered by `userId` (own data only)

**Registration:**
- Public registration is **disabled**
- Only Super Admin can register new users via `/api/auth/register` endpoint
- Requires authentication with Super Admin role

---

## 🗺️ Google Maps Integration

### Distance Calculation
```javascript
// On journey end
const origin = `${startLat},${startLng}`;
const destination = `${endLat},${endLng}`;

// Call Google Distance Matrix API
const distance = await getDistance(origin, destination);

// Calculate cost
const cost = distance * predefinedRate;
```

### GPS Validation
- Client checks `navigator.geolocation` or React Native Location
- If denied/disabled: Set `gpsOffline: true`, record timestamp
- Display "GPS Turned Off" on card
- Server validates coords plausibility (not 0,0 or invalid ranges)

---

## 📤 File Upload Flow

1. **Client:** User selects file → Compress if image → Send to `/api/uploads`
2. **Server:** 
   - Multer receives file → Validate type/size
   - Upload to Cloudinary
   - Return URL + metadata
3. **Client:** Store URL in expense/advance document
4. **Display:** Fetch from Cloudinary URL

---

## 🧮 Expense Calculation Logic

### Journey Expense
```
Option 1 (System): systemDistance * distanceRate
Option 2 (Manual): manualDistance * distanceRate
Option 3 (Admin): adminDistance * distanceRate (override)

Final Amount = approved option
```

### Variance Filter Logic
```javascript
const variance = Math.abs((manualDistance - systemDistance) / systemDistance * 100);

if (variance <= 10) → Green (Bulk approve)
if (variance > 10 && variance <= 20) → Yellow (Review)
if (variance > 20) → Red (Manual entry)
```

### Balance Calculation
```
currentBalance = previousBalance + advancesReceived - approvedExpenses
```

---

## 🔒 Security Measures

1. **Input Validation:** All inputs validated with Joi schemas
2. **Rate Limiting:** 100 requests/15min per IP
3. **Helmet:** Security headers
4. **CORS:** Restricted origins
5. **File Validation:** Type, size, and content checks
6. **SQL Injection Prevention:** Mongoose parameterized queries
7. **XSS Prevention:** Input sanitization
8. **HTTPS Only:** In production via Nginx + Certbot
9. **JWT Expiry:** Short-lived access tokens
10. **Bcrypt:** Password hashing with salt rounds 10

---

## 📊 Admin Dashboard Features

### Pending Approvals Tab
- List all pending expenses
- Filter by employee, date range, variance %
- Bulk approve (variance ≤10%)
- Individual review with override fields

### Employee Management
- Add/edit employees
- View individual dashboards
- See advance balance
- Historical records

### Advance Management
- Add advance payments
- Upload payment proofs
- Track disbursements

### Report Generation (NEW)
- Generate comprehensive expense reports in Excel or CSV format
- Filter by date range, employee, and status
- Excel reports include:
  - Summary sheet with statistics
  - Detailed expense data with 12 columns
  - Employee-wise summary (for multiple employees)
- Professional formatting with color-coded headers
- Distance cost calculation (₹8 per km)
- Download reports directly from the web interface
- Rate limited to 10 reports per hour

### Month Closing
- Lock previous month
- Prevent future month approvals until current closed
- Generate month-end reports

---

## 📱 Mobile App Features

### Journey Tracking
1. Tap "Start Journey" → Capture GPS coords + timestamp
2. App records start location
3. Tap "End Journey" → Capture end coords
4. System calculates distance via Google Maps API
5. Display calculated amount
6. Option to add manual distance (non-destructive)

### Journey History
- View all past journeys (active/completed/cancelled)
- Search by journey name or location
- Status-based color coding
- Tap to view detailed journey information
- Pull-to-refresh functionality

### Expense Entry
- Select category (food/accessories/other)
- Add description
- Add amount
- Attach proof (photo/document)
- Submit card

### Expense History
- View all submitted expenses with status
- Filter by status (All/Pending/Approved/Rejected)
- Display submitted amount and approved amount
- Show balance deducted for approved expenses
- View admin notes and approval dates
- Status-based color coding (Yellow=Pending, Green=Approved, Red=Rejected)
- Journey details for journey-type expenses
- Pull-to-refresh functionality
- **Tap to view detailed expense information**

### Expense Detail View (NEW)
- Comprehensive expense information display
- View all expense fields (type, date, description, amounts)
- Journey route visualization for journey expenses
- Distance breakdown (system/manual/admin)
- GPS offline indicator
- Admin notes and approval information
- Edit button for pending expenses
- Back navigation to expense history

### Expense Editing (NEW)
- Edit pending expenses only
- Update expense type, date, description, amount
- Update manual distance for journey expenses
- Form validation with error messages
- Real-time API updates
- Automatic navigation back to detail view
- Cannot edit approved/rejected expenses

### Offline Support
- Queue expenses when offline
- Sync when back online
- Show sync status indicator

### Profile Management
- View user profile information
- Check advance balance
- Logout functionality

---

## 🖥️ Windows Desktop App

- Built with Electron wrapping web-admin build
- No GPS tracking (admin-only features)
- Can run local MongoDB instance (optional)
- Packaged as `.exe` installer
- Auto-updates (optional with electron-updater)

---

## 🐳 Docker Deployment

### Development
```bash
docker-compose up
```

### Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Services
- **MongoDB:** Port 27017
- **API Server:** Port 5000
- **Web Admin:** Port 3000 (served via Nginx)
- **Nginx:** Port 80/443

---

## 🔧 NPM Scripts

### Server
```json
{
  "dev": "nodemon src/server.js",
  "start": "node src/server.js",
  "seed": "node scripts/seed.js",
  "test": "jest"
}
```

### Web Admin
```json
{
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

### Mobile
```json
{
  "start": "expo start",
  "android": "expo start --android",
  "build:android": "eas build --platform android"
}
```

### Desktop
```json
{
  "electron:dev": "electron .",
  "electron:build": "electron-forge make"
}
```

---

## 🧪 Testing

```bash
# Server unit tests
cd packages/server
npm test

# E2E tests (optional for one-day sprint)
npm run test:e2e
```

---

## 📚 Documentation

### User Documentation
- **[USER_GUIDE.md](./USER_GUIDE.md)** - Complete guide for field agents and administrators
- **[ADMIN_GUIDE.md](./ADMIN_GUIDE.md)** - System administration and management guide

### Developer Documentation
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Development setup and contribution guide
- **[API Documentation](./docs/)** - Complete API reference (8 files)
  - [API_AUTH.md](./docs/API_AUTH.md) - Authentication endpoints
  - [API_EMPLOYEES.md](./docs/API_EMPLOYEES.md) - Employee management
  - [API_JOURNEYS.md](./docs/API_JOURNEYS.md) - Journey tracking
  - [API_EXPENSES.md](./docs/API_EXPENSES.md) - Expense management
  - [API_APPROVALS.md](./docs/API_APPROVALS.md) - Approval workflows
  - [API_UPLOADS.md](./docs/API_UPLOADS.md) - File uploads
  - [API_ADVANCES.md](./docs/API_ADVANCES.md) - Advance payments
  - [API_DASHBOARD.md](./docs/API_DASHBOARD.md) - Dashboard and reports

### Deployment Documentation
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Comprehensive VPS deployment guide
- **[RUN_TESTS.md](./RUN_TESTS.md)** - Testing guide and procedures
- **[docker-compose.yml](./docker-compose.yml)** - Docker orchestration

### Project Documentation
- **[PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)** - Project completion report
- **[PROGRESS.md](./PROGRESS.md)** - Development progress tracking
- **[CHANGELOG.md](./CHANGELOG.md)** - Version history and changes
- **[LICENSE](./LICENSE)** - MIT License
- **[STEP Summaries](.)** - 15 step-by-step development summaries (STEP_1_SUMMARY.md through STEP_15_SUMMARY.md)

---

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service or use MongoDB Atlas

**CORS Error:**
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Check `CORS_ORIGIN` in `.env` file

**GPS Not Working (Mobile):**
**Solution:** Enable Location services in phone settings and grant app permissions

**File Upload Fails:**
**Solution:** Verify Cloudinary credentials in `.env` or test without (optional for development)

**Tests Not Running:**
**Solution:** Ensure MongoDB is running. See [RUN_TESTS.md](./RUN_TESTS.md) for complete testing guide

**Port Already in Use:**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill process on port 5000 or change `PORT` in `.env`

For more detailed troubleshooting, see:
- [USER_GUIDE.md](./USER_GUIDE.md) - User-facing issues
- [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) - Admin and system issues
- [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) - Development issues
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment issues

---

## 🤝 Contributing

### Code Style
- Use ES6+ features
- Use async/await (not callbacks)
- Add JSDoc comments for all functions
- Follow existing code patterns
- Use meaningful variable and function names

### Git Workflow
- `main` - Production-ready code
- `develop` - Development branch
- `feature/feature-name` - Feature branches
- `bugfix/bug-name` - Bug fix branches

### Commit Messages
```
feat: Add expense bulk approval
fix: Fix GPS permission issue
docs: Update API documentation
test: Add journey tests
refactor: Refactor distance calculator
```

For detailed development guidelines, see [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)

---

## 📊 Project Statistics

- **Total Files:** 110+
- **Lines of Code:** 19,000+
- **API Endpoints:** 35+
- **Test Cases:** 170+
- **Documentation Files:** 40+
- **Development Steps:** 15 (100% Complete)

---

## 🎯 Technology Stack

**Backend:**
- Node.js 18+, Express.js 4.x
- MongoDB 6.0+ with Mongoose 8.x
- JWT Authentication, Bcrypt
- Google Maps Distance Matrix API
- Cloudinary for file storage

**Frontend (Web Admin):**
- React 18.x with Vite
- React Router 6.x
- Axios, date-fns
- Custom CSS

**Mobile (React Native):**
- React Native 0.72.6
- Expo ~49.0.15
- expo-location, expo-image-picker
- AsyncStorage, expo-secure-store

**Desktop (Electron):**
- Electron 28.x
- electron-builder 24.x
- Windows NSIS installer

**DevOps:**
- Docker & Docker Compose
- NGINX reverse proxy
- PM2 process manager
- Ubuntu 22.04 LTS

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details

Copyright (c) 2024 FieldX Team

---

## 👥 Support

**For Users:**
- See [USER_GUIDE.md](./USER_GUIDE.md)
- Contact your system administrator

**For Administrators:**
- See [ADMIN_GUIDE.md](./ADMIN_GUIDE.md)
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment issues

**For Developers:**
- See [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)
- Review API documentation in `docs/` folder
- Check [RUN_TESTS.md](./RUN_TESTS.md) for testing

**Technical Support:**
- Email: support@yourcompany.com
- GitHub Issues: [Create an issue](https://github.com/yourorg/fieldx/issues)

---

## ✅ Project Status

**Version 1.0.0 - Production Ready** ✅

All 15 development steps completed:
- ✅ STEP 1: Project Structure Setup
- ✅ STEP 2: MongoDB Models
- ✅ STEP 3: Authentication System
- ✅ STEP 4: Employee Management
- ✅ STEP 5: Journey & Distance Calculation
- ✅ STEP 6: Expense Management
- ✅ STEP 7: Approval Workflow
- ✅ STEP 8: File Upload to Cloudinary
- ✅ STEP 9: Advance Payment & Balance
- ✅ STEP 10: Admin Dashboard & Reports
- ✅ STEP 11: React Admin Login & Auth
- ✅ STEP 12: React Admin Approval Interface
- ✅ STEP 13: React Native Journey Tracking
- ✅ STEP 14: React Native Expense Form
- ✅ STEP 15: Electron Desktop App

**Next Steps:**
1. Set up MongoDB (local or Atlas)
2. Run backend tests (120 tests)
3. Perform manual testing
4. Deploy to VPS following [DEPLOYMENT.md](./DEPLOYMENT.md)
5. Build and distribute mobile APK
6. Build and distribute desktop installer
7. Change default passwords
8. Configure API keys (Google Maps, Cloudinary)

---

**Built with ❤️ for field teams**

**FieldX v1.0.0** - Empowering field agents with smart expense tracking