# FieldX - Comprehensive Testing Guide

**Last Updated:** 2025-11-16  
**Status:** Ready for Testing  
**Progress:** 15/15 Steps Complete (100%)

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Backend Testing](#backend-testing)
4. [Web Admin Testing](#web-admin-testing)
5. [Mobile App Testing](#mobile-app-testing)
6. [Desktop App Testing](#desktop-app-testing)
7. [Integration Testing](#integration-testing)
8. [Expected Results](#expected-results)
9. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

### Required Software

**1. Node.js and npm**
- Node.js 18+ (LTS recommended)
- npm 9+ (comes with Node.js)

**Verify installation:**
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

**Install if needed:**
- Download from: https://nodejs.org/
- Choose LTS version
- Follow installer instructions

---

**2. MongoDB**
- MongoDB 6.0+ (Community Edition)

**Verify installation:**
```bash
mongod --version  # Should show v6.x.x or higher
```

**Install if needed:**
- Download from: https://www.mongodb.com/try/download/community
- Follow installation guide for your OS
- Start MongoDB service

**Alternative: MongoDB Atlas (Cloud)**
- Sign up at: https://www.mongodb.com/cloud/atlas
- Create free cluster
- Get connection string
- Use in .env file

---

**3. Git**
- Git 2.x+

**Verify installation:**
```bash
git --version  # Should show git version 2.x.x
```

**Install if needed:**
- Download from: https://git-scm.com/downloads

---

**4. Code Editor (Optional but Recommended)**
- Visual Studio Code: https://code.visualstudio.com/
- Or any text editor of your choice

---

**5. API Testing Tool (Optional)**
- Postman: https://www.postman.com/downloads/
- Or Thunder Client (VS Code extension)
- Or cURL (command line)

---

**6. For Mobile Testing**
- Expo Go app on Android device
  - Download from Google Play Store
  - Search for "Expo Go"
  - Install on your Android phone

**OR**

- Android Studio with Android Emulator
  - Download from: https://developer.android.com/studio
  - Follow setup guide
  - Create virtual device (Android 11+)

---

**7. For Desktop Testing (Windows Only)**
- Windows 10 or later
- Administrator privileges (for installer testing)

---

## 🌍 Environment Setup

### Step 1: Clone or Navigate to Project

```bash
# If you have the project locally
cd path/to/fieldx

# If cloning from repository
git clone <repository-url>
cd fieldx
```

---

### Step 2: Set Up Environment Variables

**Backend (.env)**

Create `packages/server/.env` file:

```bash
cd packages/server
cp .env.example .env
```

Edit `.env` with your values:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/fieldx
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fieldx

# JWT Secrets (use strong random strings)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-too

# Cloudinary (Sign up at https://cloudinary.com/)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Google Maps API (Get from https://console.cloud.google.com/)
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Server Configuration
PORT=5000
NODE_ENV=development
DEFAULT_DISTANCE_RATE=8
```

**How to get API keys:**

1. **Cloudinary:**
   - Sign up at https://cloudinary.com/
   - Go to Dashboard
   - Copy Cloud Name, API Key, API Secret

2. **Google Maps API:**
   - Go to https://console.cloud.google.com/
   - Create new project or select existing
   - Enable "Distance Matrix API"
   - Create credentials → API Key
   - Copy the API key

---

**Web Admin (.env)**

Create `packages/web-admin/.env` file:

```bash
cd packages/web-admin
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://72.61.227.176:5000/api
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

---

**Mobile App (.env)**

Create `packages/mobile/.env` file:

```bash
cd packages/mobile
cp .env.example .env
```

Edit `.env`:

```env
API_URL=http://your-computer-ip:5000/api
# Replace 'your-computer-ip' with your actual local IP
# Find your IP:
# Windows: ipconfig (look for IPv4 Address)
# Mac/Linux: ifconfig or ip addr
# Example: API_URL=http://192.168.1.100:5000/api
```

**Important:** Do NOT use `localhost` or `127.0.0.1` for mobile app - use your computer's local network IP address!

---

**Desktop App (.env)**

Create `packages/desktop-admin/.env` file:

```bash
cd packages/desktop-admin
cp .env.example .env
```

Edit `.env`:

```env
NODE_ENV=development
VITE_API_URL=http://72.61.227.176:5000/api
```

---

### Step 3: Install Dependencies

**Install all dependencies for all packages:**

```bash
# Backend
cd packages/server
npm install

# Web Admin
cd ../web-admin
npm install

# Mobile App
cd ../mobile
npm install

# Desktop App
cd ../desktop-admin
npm install
```

**This may take 5-10 minutes depending on your internet speed.**

---

### Step 4: Start MongoDB

**If using local MongoDB:**

```bash
# Windows (if installed as service)
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
# OR
sudo service mongod start

# Verify MongoDB is running
mongosh  # Should connect to MongoDB shell
# Type 'exit' to quit
```

**If using MongoDB Atlas:**
- No action needed - it's already running in the cloud

---

## 🧪 Backend Testing

### Step 1: Start Backend Server

```bash
cd packages/server
npm run dev
```

**Expected output:**
```
🚀 Server running on port 5000
✅ MongoDB connected successfully
```

**If you see errors:**
- Check MongoDB is running
- Check .env file has correct MONGODB_URI
- Check port 5000 is not in use

---

### Step 2: Run Backend Test Scripts

**Keep the server running in one terminal, open a new terminal for tests.**

**Test 1: Authentication (STEP 3)**

```bash
cd packages/server
node scripts/testAuth.js
```

**Expected:** 10/10 tests pass

---

**Test 2: Employee Management (STEP 4)**

```bash
node scripts/testEmployees.js
```

**Expected:** 22/22 tests pass

---

**Test 3: Journey Tracking (STEP 5)**

```bash
node scripts/testJourneys.js
```

**Expected:** 22/22 tests pass

---

**Test 4: Expense Management (STEP 6)**

```bash
node scripts/testExpenses.js
```

**Expected:** 20/20 tests pass

---

**Test 5: Approval Workflow (STEP 7)**

```bash
node scripts/testApprovals.js
```

**Expected:** 14/14 tests pass

---

**Test 6: File Upload (STEP 8)**

```bash
node scripts/testUploads.js
```

**Expected:** 10/10 tests pass

---

**Test 7: Advance Payment (STEP 9)**

```bash
node scripts/testAdvances.js
```

**Expected:** 12/12 tests pass

---

**Test 8: Dashboard & Reports (STEP 10)**

```bash
node scripts/testDashboard.js
```

**Expected:** 10/10 tests pass

---

### Step 3: Manual API Testing (Optional)

**Use Postman or cURL to test endpoints manually.**

**Example: Login**

```bash
curl -X POST http://72.61.227.176:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fieldx.com","password":"admin123"}'
```

**Expected response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "user": {
      "id": "...",
      "email": "admin@fieldx.com",
      "name": "Admin User",
      "role": "admin"
    }
  }
}
```

**See API documentation in `docs/` folder for all endpoints.**

---

## 🌐 Web Admin Testing

### Step 1: Start Web Admin Dev Server

**Make sure backend is running first!**

```bash
cd packages/web-admin
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

---

### Step 2: Open in Browser

Open browser and navigate to: **http://localhost:3000**

---

### Step 3: Test Login (STEP 11)

**Test Case 1: Valid Login**
1. Enter email: `admin@fieldx.com`
2. Enter password: `admin123`
3. Click "Login"

**Expected:**
- ✅ Redirects to dashboard/approvals page
- ✅ No error messages
- ✅ User info displayed in header

**Test Case 2: Invalid Credentials**
1. Enter email: `wrong@email.com`
2. Enter password: `wrongpass`
3. Click "Login"

**Expected:**
- ✅ Error message: "Invalid credentials"
- ✅ Stays on login page

**Test Case 3: Form Validation**
1. Leave email empty
2. Click "Login"

**Expected:**
- ✅ Error message: "Email is required"

---

### Step 4: Test Approvals Interface (STEP 12)

**Prerequisites:** Create some test expenses using backend test scripts

**Test Case 1: View Pending Expenses**
1. Navigate to Approvals page
2. Check "Pending" filter

**Expected:**
- ✅ List of pending expenses displayed
- ✅ Each expense shows: employee name, amount, date, category
- ✅ Variance indicator (green/yellow/red)

**Test Case 2: View Expense Details**
1. Click on any expense card

**Expected:**
- ✅ Modal opens with full expense details
- ✅ Shows journey map (if journey expense)
- ✅ Shows uploaded files
- ✅ Shows distance options (if journey)

**Test Case 3: Approve Expense**
1. Open expense detail modal
2. Select approval option (System/Manual/Admin distance)
3. Click "Approve"

**Expected:**
- ✅ Success message
- ✅ Expense moves to "Approved" tab
- ✅ Modal closes

**Test Case 4: Reject Expense**
1. Open expense detail modal
2. Enter rejection reason
3. Click "Reject"

**Expected:**
- ✅ Success message
- ✅ Expense moves to "Rejected" tab
- ✅ Modal closes

**Test Case 5: Bulk Approve (Green Expenses)**
1. Check "Pending" filter
2. Click "Bulk Approve Green" button

**Expected:**
- ✅ All green (≤10% variance) expenses approved
- ✅ Success message with count
- ✅ List updates

**Test Case 6: Filter by Variance**
1. Click "Green" filter

**Expected:**
- ✅ Only green expenses shown

2. Click "Yellow" filter

**Expected:**
- ✅ Only yellow expenses shown

3. Click "Red" filter

**Expected:**
- ✅ Only red expenses shown

---

### Step 5: Test Logout

1. Click logout button

**Expected:**
- ✅ Redirects to login page
- ✅ Cannot access protected routes
- ✅ Token cleared from localStorage

---

## 📱 Mobile App Testing

### Step 1: Start Mobile App

**Make sure backend is running first!**

```bash
cd packages/mobile
npm start
```

**Expected output:**
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android)
```

---

### Step 2: Connect Device

**Option A: Physical Android Device**
1. Install "Expo Go" from Google Play Store
2. Open Expo Go app
3. Scan QR code from terminal
4. Wait for app to load

**Option B: Android Emulator**
1. Start Android emulator
2. Press 'a' in terminal to open on Android
3. Wait for app to load

---

### Step 3: Test Journey Tracking (STEP 13)

**Test Case 1: GPS Permission**
1. Open app
2. Navigate to Journey screen

**Expected:**
- ✅ GPS permission prompt appears
- ✅ After granting, GPS status shows "Enabled"

**Test Case 2: Start Journey**
1. Click "Start Journey" button

**Expected:**
- ✅ Journey starts
- ✅ Start location captured
- ✅ Start time displayed
- ✅ GPS coordinates shown

**Test Case 3: End Journey**
1. Move to different location (or wait a few seconds)
2. Click "End Journey" button

**Expected:**
- ✅ Journey ends
- ✅ Distance calculated (Haversine formula)
- ✅ Success message
- ✅ Journey saved to backend

**Test Case 4: Manual Distance**
1. Start new journey
2. Enter manual distance (e.g., 50 km)
3. End journey

**Expected:**
- ✅ Both system and manual distances saved
- ✅ Variance calculated

**Test Case 5: GPS Disabled**
1. Disable GPS on device
2. Try to start journey

**Expected:**
- ✅ Warning message: "GPS is disabled"
- ✅ Cannot start journey
- ✅ Prompt to enable GPS

---

### Step 4: Test Expense Form (STEP 14)

**Test Case 1: Create Expense**
1. Navigate to Expense screen
2. Select category (Food/Accessories/Other)
3. Enter description
4. Enter amount
5. Click "Submit"

**Expected:**
- ✅ Expense created
- ✅ Success message
- ✅ Form resets

**Test Case 2: Upload Photo (Camera)**
1. Click "Add File" → "Take Photo"
2. Grant camera permission
3. Take photo
4. Confirm

**Expected:**
- ✅ Photo appears in preview
- ✅ Image compressed (check file size)
- ✅ Can remove photo

**Test Case 3: Upload Photo (Gallery)**
1. Click "Add File" → "Choose from Gallery"
2. Select photo
3. Confirm

**Expected:**
- ✅ Photo appears in preview
- ✅ Image compressed
- ✅ Can remove photo

**Test Case 4: Upload Document**
1. Click "Add File" → "Choose Document"
2. Select PDF/DOC file
3. Confirm

**Expected:**
- ✅ Document appears in preview
- ✅ Shows file name and type
- ✅ Can remove document

**Test Case 5: Multiple Files**
1. Add 3-4 files (photos + documents)
2. Submit expense

**Expected:**
- ✅ All files uploaded
- ✅ Success message
- ✅ Files visible in backend

**Test Case 6: Offline Mode**
1. Disable WiFi and mobile data
2. Create expense with files
3. Click "Submit"

**Expected:**
- ✅ Expense queued for later
- ✅ Message: "Saved offline, will sync when online"
- ✅ Expense stored in AsyncStorage

4. Re-enable internet

**Expected:**
- ✅ Expense auto-syncs to backend
- ✅ Success message
- ✅ Queue cleared

---

## 🖥️ Desktop App Testing

### Step 1: Build Web Admin

```bash
cd packages/web-admin
npm run build
```

**Expected:**
- ✅ Build completes successfully
- ✅ `dist/` folder created with files

---

### Step 2: Copy Build to Desktop App

```bash
cd ../desktop-admin

# Windows
xcopy ..\web-admin\dist dist\ /E /I /Y

# Mac/Linux
cp -r ../web-admin/dist ./dist
```

---

### Step 3: Install Desktop Dependencies

```bash
npm install
```

---

### Step 4: Run Desktop App in Development

```bash
npm start
```

**Expected:**
- ✅ Electron window opens
- ✅ Web admin loads inside window
- ✅ Window size: 1280x800
- ✅ DevTools available (F12)

---

### Step 5: Test Desktop Features

**Test Case 1: Window Controls**
1. Minimize window
2. Maximize window
3. Restore window
4. Resize window

**Expected:**
- ✅ All window controls work
- ✅ Minimum size enforced (1024x768)

**Test Case 2: Application Menu**
1. Click "File" menu
2. Click "Refresh"

**Expected:**
- ✅ Page refreshes

3. Click "View" menu
4. Click "Toggle DevTools"

**Expected:**
- ✅ DevTools open/close

**Test Case 3: Keyboard Shortcuts**
1. Press `Ctrl+R`

**Expected:**
- ✅ Page refreshes

2. Press `F12`

**Expected:**
- ✅ DevTools toggle

3. Press `F11`

**Expected:**
- ✅ Fullscreen toggle

**Test Case 4: All Web Admin Features**
- Test login
- Test approvals
- Test all features from web admin testing

**Expected:**
- ✅ All features work identically to browser version

---

### Step 6: Build Windows Installer (Optional)

**Note:** This requires Windows OS

```bash
npm run build
```

**Expected:**
- ✅ Build process completes (may take 5-10 minutes)
- ✅ Installer created in `release/` folder
- ✅ File: `FieldX Admin Setup 1.0.0.exe`

**Test Case: Install and Run**
1. Double-click installer
2. Follow installation wizard
3. Launch from Start Menu

**Expected:**
- ✅ Installs successfully
- ✅ Desktop shortcut created
- ✅ Start Menu entry created
- ✅ App launches and works

---

## 🔗 Integration Testing

### Test 1: End-to-End Journey Flow

**Scenario:** Field agent creates journey, submits expense, admin approves

**Steps:**

1. **Mobile App (as User):**
   - Login as user
   - Start journey
   - Travel (or wait)
   - End journey
   - Note the journey ID

2. **Mobile App (as User):**
   - Create expense
   - Link to journey
   - Upload receipt photo
   - Submit

3. **Web Admin (as Admin):**
   - Login as admin
   - Go to Approvals
   - Find the expense
   - View details
   - Check journey map
   - Approve with system distance

4. **Backend:**
   - Check database for expense status
   - Verify balance updated

**Expected:**
- ✅ Journey created with GPS coordinates
- ✅ Expense linked to journey
- ✅ File uploaded to Cloudinary
- ✅ Expense appears in admin panel
- ✅ Approval updates status
- ✅ User balance decreases

---

### Test 2: Offline to Online Sync

**Scenario:** User creates expense offline, syncs when online

**Steps:**

1. **Mobile App:**
   - Disable internet
   - Create expense with photo
   - Submit

2. **Check:**
   - Expense in AsyncStorage queue

3. **Mobile App:**
   - Enable internet
   - Wait for auto-sync

4. **Web Admin:**
   - Check if expense appears

**Expected:**
- ✅ Expense queued offline
- ✅ Auto-syncs when online
- ✅ Appears in admin panel
- ✅ File uploaded successfully

---

### Test 3: Multi-Platform Access

**Scenario:** Admin uses both web and desktop app

**Steps:**

1. **Web Admin (Browser):**
   - Login
   - Approve some expenses

2. **Desktop App:**
   - Login with same credentials
   - Check approved expenses

**Expected:**
- ✅ Same data in both platforms
- ✅ Real-time sync
- ✅ Consistent UI/UX

---

## ✅ Expected Results Summary

### Backend Tests
- ✅ Authentication: 10/10 tests pass
- ✅ Employees: 22/22 tests pass
- ✅ Journeys: 22/22 tests pass
- ✅ Expenses: 20/20 tests pass
- ✅ Approvals: 14/14 tests pass
- ✅ Uploads: 10/10 tests pass
- ✅ Advances: 12/12 tests pass
- ✅ Dashboard: 10/10 tests pass
- **Total: 120/120 tests pass**

### Web Admin Tests
- ✅ Login/Logout works
- ✅ Approvals interface functional
- ✅ Expense details modal works
- ✅ Approve/Reject works
- ✅ Bulk approve works
- ✅ Filters work
- ✅ Journey maps display

### Mobile App Tests
- ✅ GPS permissions work
- ✅ Journey tracking works
- ✅ Distance calculation accurate
- ✅ Expense form works
- ✅ File upload works (camera/gallery/documents)
- ✅ Image compression works
- ✅ Offline queue works
- ✅ Auto-sync works

### Desktop App Tests
- ✅ App launches
- ✅ Web admin loads
- ✅ All features work
- ✅ Window controls work
- ✅ Menus work
- ✅ Keyboard shortcuts work
- ✅ Installer builds (Windows)

---

## 🐛 Troubleshooting

### Backend Issues

**Issue: MongoDB connection failed**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
- Check MongoDB is running: `mongosh`
- Check MONGODB_URI in .env
- Try: `sudo systemctl start mongod` (Linux/Mac)
- Try: `net start MongoDB` (Windows)

---

**Issue: Port 5000 already in use**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
- Change PORT in .env to 5001
- Or kill process using port 5000:
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:5000 | xargs kill`

---

**Issue: JWT_SECRET not defined**
```
Error: JWT_SECRET is required
```

**Solution:**
- Check .env file exists in packages/server/
- Check JWT_SECRET is set
- Restart server after editing .env

---

### Web Admin Issues

**Issue: Cannot connect to API**
```
Network Error
```

**Solution:**
- Check backend is running on port 5000
- Check VITE_API_URL in .env
- Check browser console for CORS errors
- Try: `http://72.61.227.176:5000/api/auth/login` in browser

---

**Issue: Login fails with 401**
```
Invalid credentials
```

**Solution:**
- Check user exists in database
- Default admin: email=`admin@fieldx.com`, password=`admin123`
- Create user using backend test script
- Check backend logs for errors

---

### Mobile App Issues

**Issue: Cannot connect to API**
```
Network Error
```

**Solution:**
- Check API_URL in .env uses local IP, not localhost
- Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Example: `API_URL=http://192.168.1.100:5000/api`
- Check phone and computer on same WiFi network
- Check firewall allows port 5000

---

**Issue: GPS not working**
```
Location permission denied
```

**Solution:**
- Grant location permission in app settings
- Enable GPS on device
- For emulator: Send mock location in Android Studio

---

**Issue: Camera not working**
```
Camera permission denied
```

**Solution:**
- Grant camera permission in app settings
- For emulator: Use virtual camera in Android Studio

---

**Issue: Expo app won't load**
```
Unable to resolve module
```

**Solution:**
- Clear cache: `npm start -- --clear`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Expo Go app is latest version

---

### Desktop App Issues

**Issue: Blank white screen**
```
App opens but shows nothing
```

**Solution:**
- Check dist/ folder exists and has files
- Rebuild web admin: `cd ../web-admin && npm run build`
- Copy dist again
- Check DevTools console for errors (F12)

---

**Issue: Build fails**
```
electron-builder error
```

**Solution:**
- Check disk space (need ~500MB)
- Check Node.js version (18+)
- Try: `npm install` again
- Check Windows Defender not blocking

---

## 📝 Test Execution Log

**Record your test results:**

| Test Category | Status | Pass/Fail | Notes |
|---------------|--------|-----------|-------|
| Backend - Auth | ⏳ | /10 | |
| Backend - Employees | ⏳ | /22 | |
| Backend - Journeys | ⏳ | /22 | |
| Backend - Expenses | ⏳ | /20 | |
| Backend - Approvals | ⏳ | /14 | |
| Backend - Uploads | ⏳ | /10 | |
| Backend - Advances | ⏳ | /12 | |
| Backend - Dashboard | ⏳ | /10 | |
| Web Admin - Login | ⏳ | | |
| Web Admin - Approvals | ⏳ | | |
| Mobile - Journey | ⏳ | | |
| Mobile - Expense | ⏳ | | |
| Desktop - Launch | ⏳ | | |
| Desktop - Features | ⏳ | | |
| Integration - E2E | ⏳ | | |

---

## 🎯 Next Steps After Testing

1. ✅ Complete all tests
2. ✅ Document any issues found
3. ✅ Fix critical bugs
4. ⏳ Proceed to deployment preparation
5. ⏳ Create production environment
6. ⏳ Deploy to VPS

---

**Happy Testing! 🚀**

For issues or questions, refer to:
- `docs/` folder for API documentation
- `STEP_X_SUMMARY.md` files for feature details
- `PROGRESS.md` for project status
- `DEBUG_AND_ISSUES_LOG.md` for known issues

