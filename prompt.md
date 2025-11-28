# 15-STEP-PROMPT.md - Detailed AI Assistant Prompts for FieldX Development

## 🎯 How to Use This File

These are detailed prompts designed to be copy-pasted into AI coding assistants like:
- **Continue.dev** (recommended free option)
- **Codeium**
- **GitHub Copilot**
- **Claude** (for architecture decisions)
- **ChatGPT GPT-4** (for specific problems)

Each prompt is self-contained and includes context, requirements, and expected output. Use them sequentially or jump to specific steps as needed.

---

## STEP 1: Project Structure Setup

```
CONTEXT: I'm building FieldX, a field agent expense tracking system. I need a complete monorepo structure with backend (Express), web admin (React), mobile (React Native/Expo), and desktop (Electron) apps.

TASK: Generate the complete folder structure with all necessary subdirectories for:
1. Backend server with MVC pattern (models, controllers, routes, middleware, utils, services)
2. React web admin with component-based architecture
3. React Native Expo mobile app with screen-based navigation
4. Electron desktop wrapper

REQUIREMENTS:
- Use `packages/` directory for each app
- Include `scripts/` for setup/deployment
- Include `docs/` for documentation
- Create `.gitignore` for Node.js, React, and React Native
- Create folder structure comments showing what goes where

OUTPUT: Complete directory tree with descriptions for each folder's purpose.
```

---

## STEP 2: Backend MongoDB Models

```
CONTEXT: FieldX needs 6 MongoDB models: User, Expense, Journey, Advance, Audit, and MonthLock. Users can be admin or regular users. Expenses have journey-specific fields and general expense fields. GPS can be offline which needs to be tracked.

TASK: Create complete Mongoose schemas for all 6 models with:
1. User model: email, password (hashed), role (admin/user), name, employeeId, bankDetails, upiId, advanceBalance, isActive
2. Expense model: userId, date, type (journey/food/accessories/other), journey fields (start/end coords, systemDistance, manualDistance, adminDistance), description, amount, attachments array, status (pending/approved/rejected), gps Offline flag, approval fields
3. Journey model: userId, startCoordinates, endCoordinates, addresses, timestamps, status, gpsOffline
4. Advance model: userId, amount, date, proofUrl, notes, addedBy
5. MonthLock model: userId, month, year, closedBy, closedAt
6. Audit model: action, performedBy, targetUser, targetExpense, changes object, reason, timestamp

REQUIREMENTS:
- All models must have timestamps (createdAt, updatedAt)
- Use proper Mongoose types and validation
- Add indexes where needed (email unique, compound indexes for queries)
- Include schema methods for common operations
- Add pre-save hooks for password hashing (User model)
- Use ObjectId refs for relationships

OUTPUT: 6 complete Mongoose model files with all validations, indexes, and methods.
```

---

## STEP 3: Authentication System

```
CONTEXT: Need JWT-based authentication with access and refresh tokens. Users log in with email/password. Tokens should be short-lived (access: 1 day, refresh: 7 days). Need middleware to protect routes and check admin role.

TASK: Create complete authentication system:
1. authController.js with login and refresh endpoints
2. auth.js middleware for JWT verification
3. adminOnly middleware for admin-only routes
4. jwt.js utility for token generation and verification
5. Password hashing with bcrypt (salt rounds: 10)

REQUIREMENTS:
- Login endpoint validates email/password, returns both tokens and user info
- Refresh endpoint validates refresh token and returns new access token
- Auth middleware extracts token from Authorization header, verifies it, attaches user to req.user
- Admin middleware checks req.user.role === 'admin'
- Handle all error cases (missing token, invalid token, expired token, wrong password)
- Use environment variables for JWT secrets (JWT_SECRET, JWT_REFRESH_SECRET)
- Include TypeScript-style JSDoc comments

OUTPUT: Complete auth system with controller, middlewares, and utils.
```

---

## STEP 4: Employee Management Endpoints

```
CONTEXT: Admins need to create, read, update employees. Each employee gets login credentials, bank details, and UPI ID. Need full CRUD operations with proper validation.

TASK: Create employee management system:
1. employeeController.js with: createEmployee, getAllEmployees, getEmployeeById, updateEmployee, deleteEmployee (soft delete)
2. employees.js router connecting all routes
3. Joi validation schema for employee creation/update
4. Pagination support for employee list (page, limit query params)
5. Search functionality by name or email

REQUIREMENTS:
- POST /api/employees - Create employee (admin only, auto-generate password or accept provided one)
- GET /api/employees - List all with pagination, search, and filter
- GET /api/employees/:id - Get single employee with full details
- PUT /api/employees/:id - Update employee (admin only)
- DELETE /api/employees/:id - Soft delete (set isActive: false)
- Validate email uniqueness, employeeId uniqueness
- Hash password on creation
- Return user without password field
- Handle all error cases

OUTPUT: Complete employee CRUD with controller, routes, and validation.
```

---

## STEP 5: Journey & Distance Calculation

```
CONTEXT: Users start/end journeys with GPS coordinates. When journey ends, call Google Maps Distance Matrix API to calculate distance. Store both system-calculated and manual distances. Handle GPS offline scenarios.

TASK: Create journey tracking system:
1. journeyController.js with: startJourney, endJourney, getJourneys
2. mapsService.js for Google Maps API integration
3. distanceCalculator.js utility for calculations
4. Handle GPS offline detection and recording

REQUIREMENTS:
- POST /api/journeys/start - Capture start coords, timestamp, check if GPS is offline
- POST /api/journeys/end/:id - Capture end coords, call Google Maps API, calculate distance in KM, create associated expense
- Google Maps Distance Matrix API call with error handling and retry logic
- Store distance in kilometers (convert from meters)
- If GPS offline, set gpsOffline: true and skip Google API call
- Calculate cost: distance × rate (rate from env or default ₹8/km)
- Return journey with calculated amounts
- Handle rate limiting from Google API

GOOGLE MAPS API CALL EXAMPLE:
```
GET https://maps.googleapis.com/maps/api/distancematrix/json?
origins=18.5204,73.8567
&destinations=18.5642,73.7769
&key=YOUR_API_KEY
```

OUTPUT: Complete journey tracking with Google Maps integration and distance calculation.
```

---

## STEP 6: Expense Management Endpoints

```
CONTEXT: Users create expenses (journey or non-journey types). Expenses need CRUD operations, filtering by user/date/status/variance, and support for attachments. Variance is calculated between system and manual distances.

TASK: Create expense management system:
1. expenseController.js with: createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense
2. Filtering by: userId, dateFrom, dateTo, status, type, varianceMin, varianceMax
3. Variance calculation utility
4. Pagination support

REQUIREMENTS:
- POST /api/expenses - Create non-journey expense (food, accessories, other)
- GET /api/expenses - List with filters: ?userId=X&status=pending&dateFrom=2025-11-01&varianceMin=10&varianceMax=20&page=1&limit=20
- GET /api/expenses/:id - Get single expense with full details, populate user info
- PUT /api/expenses/:id - Update expense (before approval only)
- DELETE /api/expenses/:id - Delete expense (before approval only)
- Calculate variance: |manual - system| / system × 100
- Support multiple file attachments in array
- Return expenses with calculated variance percentage
- Add variance category: low (≤10%), medium (10-20%), high (>20%)

OUTPUT: Complete expense CRUD with advanced filtering and variance calculation.
```

---

## STEP 7: Approval Workflow

```
CONTEXT: Admins approve/reject expenses. They can choose from 3 distance options: system-calculated (option 1), user manual (option 2), or admin override (option 3). Bulk approve is available for low-variance expenses (≤10%). Update user balance on approval.

TASK: Create approval system:
1. approvalController.js with: approveExpense, rejectExpense, bulkApprove
2. Balance calculation and update logic
3. Month lock enforcement
4. Audit trail creation

REQUIREMENTS:
- POST /api/expenses/:id/approve - Approve with selected option (1, 2, or 3), optional adminDistance and adminNotes
- POST /api/expenses/:id/reject - Reject with reason
- POST /api/expenses/bulk-approve - Accept array of expense IDs, approved option, approve all matching criteria
- Calculate final amount based on selected option
- Update user's advanceBalance: currentBalance - approvedAmount
- Create audit record for each approval/rejection
- Check if month is locked before approving
- Return updated expense and new user balance
- Handle concurrent approval attempts

APPROVAL LOGIC:
```javascript
if (approvedOption === 1) finalAmount = systemDistance × rate
if (approvedOption === 2) finalAmount = manualDistance × rate
if (approvedOption === 3) finalAmount = adminDistance × rate
```

OUTPUT: Complete approval system with balance updates and audit trails.
```

---

## STEP 8: File Upload to Cloudinary

```
CONTEXT: Users upload proof attachments (images, PDFs, Word docs). Files should be uploaded to Cloudinary for storage. Need validation for file type and size. Return URL to store in database.

TASK: Create file upload system:
1. uploadController.js with single file upload endpoint
2. fileUpload.js middleware using Multer
3. storageService.js for Cloudinary integration
4. File validation (type, size)

REQUIREMENTS:
- POST /api/uploads - Accept single file via multipart/form-data
- Multer config with memory storage (don't save to disk)
- Validate file types: image/jpeg, image/png, application/pdf, .doc, .docx
- Max file size: 10MB
- Upload to Cloudinary with organized folder structure: fieldx/proofs/YYYY/MM/
- Auto-transform images: resize to max 1200px width, quality 80%
- Return response: { url, filename, size, type, uploadedAt }
- Handle upload failures with proper error messages
- Delete from Cloudinary if database save fails

CLOUDINARY CONFIG:
```javascript
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
```

OUTPUT: Complete file upload system with Cloudinary integration.
```

---

## STEP 9: Advance Payment & Balance Management

```
CONTEXT: Admins add advance payments to employees. These increase the employee's balance. When expenses are approved, balance decreases. Need to track all transactions.

TASK: Create advance management system:
1. advanceController.js with: addAdvance, getAdvances, getAdvanceHistory
2. Balance calculation utility
3. Transaction history

REQUIREMENTS:
- POST /api/advances - Create advance payment (admin only, requires userId, amount, proofUrl, notes)
- GET /api/advances - List all advances with filters
- GET /api/advances/user/:userId - Get user's advance history
- Update user's advanceBalance: currentBalance + amount
- Store proof URL from Cloudinary
- Calculate current balance: SUM(advances) - SUM(approved expenses)
- Return transaction history with running balance
- Validate amount > 0
- Create audit record for each advance

BALANCE CALCULATION:
```javascript
const calculateBalance = async (userId) => {
  const advances = await Advance.find({ userId });
  const totalAdvances = advances.reduce((sum, a) => sum + a.amount, 0);
  
  const expenses = await Expense.find({ userId, status: 'approved' });
  const totalExpenses = expenses.reduce((sum, e) => sum + e.approvedAmount, 0);
  
  return totalAdvances - totalExpenses;
};
```

OUTPUT: Complete advance payment system with balance tracking.
```

---

## STEP 10: Admin Dashboard & Reports

```
CONTEXT: Admin needs dashboard with key metrics: pending approvals count, month-wise expense summary, employee expense rankings, balance overview. Also need to generate reports.

TASK: Create dashboard system:
1. dashboardController.js with: getAdminDashboard, getUserDashboard, getMonthSummary
2. Aggregation queries for statistics
3. Chart data formatting

REQUIREMENTS:
- GET /api/dashboard/admin - Return: pending count, this month total, top spenders (top 5), low balance employees (balance < 0)
- GET /api/dashboard/user/:id - Return: user's balance, pending expenses, approved this month, last 30 days trend
- GET /api/dashboard/monthly/:userId/:year/:month - Return: total expenses, breakdown by category, approval rate
- Use MongoDB aggregation pipeline for efficient queries
- Format data for charts: { labels: [], datasets: [] }
- Cache dashboard data (5 minutes) to reduce DB load
- Handle empty data gracefully

AGGREGATION EXAMPLE:
```javascript
const topSpenders = await Expense.aggregate([
  { $match: { status: 'approved', date: { $gte: monthStart } } },
  { $group: { _id: '$userId', total: { $sum: '$approvedAmount' } } },
  { $sort: { total: -1 } },
  { $limit: 5 },
  { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } }
]);
```

OUTPUT: Complete dashboard with statistics and aggregations.
```

---

## STEP 11: React Admin Login & Auth Context

```
CONTEXT: Web admin needs login page and auth context to manage tokens. Use React Context API for global auth state. Store token in localStorage (or consider secure-httponly cookies). Protect routes with PrivateRoute wrapper.

TASK: Create auth system for React web admin:
1. AuthContext.jsx with login, logout, token management
2. Login.jsx page with form
3. PrivateRoute.jsx wrapper component
4. api.js service with axios instance and interceptors

REQUIREMENTS:
- AuthContext provides: { user, token, login, logout, isLoading }
- Login page: email/password form with validation
- On successful login: store token in localStorage, set axios default header, redirect to dashboard
- Axios interceptor adds Authorization header to all requests
- Axios response interceptor handles 401 errors (logout and redirect)
- PrivateRoute checks if user is authenticated, redirects to login if not
- AdminRoute checks if user.role === 'admin'
- Logout clears localStorage and resets context

AXIOS SETUP:
```javascript
axios.defaults.baseURL = import.meta.env.VITE_API_URL;
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

OUTPUT: Complete auth system with context, login page, and route protection.
```

---

## STEP 12: React Admin Approval Interface

```
CONTEXT: Core feature - admins approve expenses with variance-based filtering. Need table with filters, expense detail modal showing map, distances, proofs, and approval options.

TASK: Create approval interface:
1. Approvals.jsx page with expense list
2. ExpenseDetail.jsx modal component
3. VarianceFilter.jsx component
4. Approval action buttons

REQUIREMENTS:
- Table showing: employee name, date, type, system distance, manual distance, variance %, amount, status
- Filters: date range picker, employee dropdown, variance dropdown (All / ≤10% / 10-20% / >20%), status
- Color-coded variance: green (≤10%), yellow (10-20%), red (>20%)
- Click row opens ExpenseDetail modal
- Modal shows:
  - Journey map (if type=journey) using Google Maps Static API or react-google-maps
  - Start/end addresses
  - Distance comparison table: Option 1 (System), Option 2 (Manual), Option 3 (Admin override input)
  - Proof attachments with image previews or PDF links
  - Admin notes textarea
  - Approve/Reject buttons
- Bulk approve button (enabled when variance filter ≤10%)
- On approve: select option (1/2/3), optionally add admin distance, submit
- Success toast notification, refresh list
- Handle loading states and errors

VARIANCE COLOR LOGIC:
```javascript
const getVarianceColor = (variance) => {
  if (variance <= 10) return 'bg-green-100 text-green-800';
  if (variance <= 20) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};
```

OUTPUT: Complete approval interface with filtering, detail modal, and actions.
```

---

## STEP 13: React Native Journey Tracking

```
CONTEXT: Mobile app's core feature - users track journeys with GPS. Need start/end buttons, GPS permission handling, distance display, and manual distance input.

TASK: Create journey tracking screen:
1. JourneyScreen.jsx with start/end flow
2. useLocation.js hook for GPS operations
3. GPSPrompt.jsx component for permission requests
4. Journey card component

REQUIREMENTS:
- Home screen shows:
  - Current balance at top
  - "Start Journey" button (large, prominent)
  - If journey active: show start time, "End Journey" button
  - Recent journeys list below
- Start Journey flow:
  1. Check GPS permission (expo-location)
  2. If denied, show GPSPrompt modal explaining why needed, with "Open Settings" button
  3. Check if location services enabled
  4. If disabled, record as "GPS Turned Off" and allow manual entry only
  5. Capture coordinates, timestamp, reverse geocode to get address
  6. POST to /api/journeys/start
  7. Show active journey indicator
- End Journey flow:
  1. Capture end coordinates
  2. POST to /api/journeys/end/:id
  3. Display calculated distance and amount
  4. Show manual distance input field (optional)
  5. If manual distance entered, recalculate and show both amounts
  6. "Add Proof" button (camera/gallery)
  7. "Submit" button creates expense

GPS PERMISSION CODE:
```javascript
const requestPermission = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission Required', 'GPS access is needed to track journeys');
    return false;
  }
  return true;
};
```

OUTPUT: Complete journey tracking with GPS handling and UI.
```

---

## STEP 14: React Native Expense Form & File Upload

```
CONTEXT: Users add non-journey expenses (food, accessories, other) with description, amount, and proof attachments. Need to compress images before upload.

TASK: Create expense form:
1. ExpenseScreen.jsx with form
2. FileUploader.jsx component
3. Image compression utility
4. Offline queue system

REQUIREMENTS:
- Form fields:
  - Category selector (Food / Accessories / Other) - button group or picker
  - Description textarea
  - Amount input (number keyboard)
  - Proof attachments (multiple): "Add Photo" and "Add Document" buttons
- Add Photo flow:
  1. Show action sheet: Take Photo / Choose from Gallery
  2. expo-image-picker for camera/gallery
  3. Compress image using expo-image-manipulator (resize to 1200px, quality 70%)
  4. Show thumbnail preview
  5. Upload to /api/uploads
  6. Store returned URL
- Add Document flow:
  1. expo-document-picker for PDF/DOC
  2. Upload to /api/uploads
  3. Show file name with icon
- Submit button:
  1. Validate all fields
  2. Check network connection
  3. If offline: queue expense in AsyncStorage for later sync
  4. If online: POST to /api/expenses
  5. Show success message and navigate to history
- Handle upload failures with retry option

IMAGE COMPRESSION:
```javascript
const compressImage = async (uri) => {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1200 } }],
    { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
  );
  return result.uri;
};
```

OUTPUT: Complete expense form with file upload and compression.
```

---

## STEP 15: Electron Desktop App

```
CONTEXT: Desktop version is for admin only. It wraps the React web admin build in Electron. No GPS needed. Should run standalone on Windows.

TASK: Create Electron app:
1. electron.js main process file
2. preload.js for secure context bridge (if needed)
3. forge.config.js or electron-builder.yml
4. Package scripts

REQUIREMENTS:
- electron.js:
  - Create BrowserWindow with size 1280x800
  - Load web-admin build from dist/ folder
  - Set up application menu with File, Edit, View, Help
  - Handle window events (minimize, maximize, close)
  - Set app icon
- Build process:
  1. Build web-admin: `npm run build` in packages/web-admin
  2. Copy build to packages/desktop-admin/dist/
  3. Package with electron-builder
- Windows installer:
  - Create .exe installer
  - Include app icon
  - Set up uninstaller
  - Add to Start Menu
- Optional: Auto-updater using electron-updater
- No need for local MongoDB - connect to remote server

ELECTRON MAIN PROCESS:
```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  
  win.loadFile(path.join(__dirname, 'dist', 'index.html'));
}

app.whenReady().then(createWindow);
```

BUILD COMMAND:
```json
{
  "scripts": {
    "build": "electron-builder --win --x64"
  },
  "build": {
    "appId": "com.fieldx.desktop",
    "productName": "FieldX Admin",
    "files": ["electron.js", "dist/**/*"],
    "win": {
      "target": "nsis",
      "icon": "assets/icon.ico"
    }
  }
}
```

OUTPUT: Complete Electron app with Windows installer.
```

---

## 🎯 BONUS PROMPTS

### Docker Compose Setup
```
CONTEXT: Need to containerize entire FieldX application for easy deployment. Should include MongoDB, backend API, and NGINX for serving frontend and reverse proxy.

TASK: Create docker-compose.yml with:
1. MongoDB service with volume persistence
2. Backend service built from Dockerfile
3. NGINX service with config for reverse proxy and static file serving
4. Network configuration

OUTPUT: Complete docker-compose.yml and Dockerfile for backend.
```

### Error Handling Middleware
```
CONTEXT: Need centralized error handling for Express API. Should catch all errors, log them, and return consistent error responses.

TASK: Create errorHandler.js middleware that:
1. Catches all errors from async routes
2. Logs errors with winston
3. Returns JSON response: { success: false, message, error (dev only) }
4. Handles MongoDB validation errors
5. Handles JWT errors
6. Handles Multer upload errors
7. Returns appropriate HTTP status codes

OUTPUT: Complete error handling middleware with logging.
```

---

## 💡 Tips for Using These Prompts

1. **Copy-paste entire prompt** - Don't summarize, the context matters
2. **One at a time** - Complete each step before moving to next
3. **Review AI output** - Always check generated code, don't blindly trust
4. **Test immediately** - Test each feature as soon as it's built
5. **Iterate if needed** - If AI output isn't right, provide more context and retry
6. **Save working code** - Commit after each successful step
7. **Use Postman** - Test backend endpoints as you build them
8. **Check logs** - Always check console/server logs for errors

---

## 🚨 Common AI Assistant Issues & Fixes

**Issue:** AI generates incomplete code
**Fix:** Ask "Please complete the code, especially the [specific part]"

**Issue:** AI uses outdated packages
**Fix:** Specify versions in prompt: "Use React 18, Express 4.18, Mongoose 8"

**Issue:** AI forgets context
**Fix:** Repeat key requirements in each prompt

**Issue:** Code doesn't work as expected
**Fix:** Provide error message and ask "This code gives error: [error]. How to fix?"

---

**These prompts are optimized for one-day development sprint. Good luck!** 🚀