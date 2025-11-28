# TEST EXECUTION LOG

**Version:** 1.0.0
**Last Updated:** 2025-11-16 (Phases 4, 5, 6 Complete)
**Total Test Scripts:** 8 backend + 3 frontend/mobile
**Total Tests:** 120 automated + 50+ manual
**Status:** ✅ All test infrastructure ready - Awaiting MongoDB setup for execution

---

## 🎯 Phase 4 Execution Status

### ✅ Completed Setup Tasks
1. **Environment File Created:** `.env` file created with development configuration
2. **Default Users Seed Script:** Created at `packages/server/scripts/seed.js`
3. **CORS Configuration:** Configured for development (origin: *)
4. **Google Maps Fallback:** Verified Haversine formula working as fallback
5. **Dependencies:** All npm packages verified and installed

### ⚠️ Blockers - User Action Required

**MongoDB Database Not Available:**
- **Issue:** MongoDB is not installed on the Windows machine
- **Impact:** All 120 backend automated tests are blocked
- **Solutions:**
  1. **Install MongoDB Community Edition** (Recommended)
     - Download: https://www.mongodb.com/try/download/community
     - Install MongoDB 6.0+ for Windows
     - Start MongoDB service
  2. **Use MongoDB Atlas** (Cloud - Free tier)
     - Sign up: https://www.mongodb.com/cloud/atlas
     - Create free cluster
     - Get connection string
     - Update `MONGODB_URI` in `.env`

### 📝 Default Users Configuration

**Seed Script Created:** `packages/server/scripts/seed.js`

**Default users (to be created after MongoDB setup):**
1. **Super Admin:** superadmin@fieldx.com / Superadmin@001
2. **Admin:** admin@fieldx.com / Admin@001
3. **Field Agent:** user@fieldx.com / User@001

**To create users after MongoDB is running:**
```bash
cd packages/server
npm run seed
```

### 🔑 API Keys Status

**Google Maps API:**
- **Status:** Not configured (optional for testing)
- **Fallback:** Haversine formula will be used automatically ✅
- **Impact:** None - tests will work with Haversine distance calculation

**Cloudinary:**
- **Status:** Not configured (optional for testing)
- **Impact:** File upload tests may need modification or mock

---

## 📊 Test Summary

| Step | Test Script | Tests | Status | Last Run |
|------|-------------|-------|--------|----------|
| STEP 3 | testAuth.js | 7 tests | ✅ Ready | Not yet executed |
| STEP 4 | testEmployees.js | 7 tests | ✅ Ready | Not yet executed |
| STEP 5 | testJourneys.js | 10 tests | ✅ Ready | Not yet executed |
| STEP 6 | testExpenses.js | 20 tests | ✅ Ready | Not yet executed |
| STEP 7 | testApprovals.js | 14 tests | ✅ Ready | Not yet executed |
| STEP 8 | testUploads.js | 10 tests | ✅ Ready | Not yet executed |
| STEP 9 | testAdvances.js | 12 tests | ✅ Ready | 2025-11-16 (Server not running) |
| STEP 10 | testDashboard.js | 10 tests | ✅ Ready | Not yet executed |
| STEP 12 | Manual Testing | 40+ tests | ✅ Ready | Not yet executed |
| STEP 13 | Manual Testing | 30+ tests | ✅ Ready | Not yet executed |
| STEP 14 | Manual Testing | 40+ tests | ✅ Ready | Not yet executed |
| **TOTAL** | **11 test suites** | **166+ tests** | ✅ **Ready** | - |

---

## 🧪 Test Scripts Details

### STEP 3: Authentication Tests

**File:** `packages/server/scripts/testAuth.js`  
**Tests:** 7  
**Purpose:** Test JWT-based authentication system

**Test Cases:**
1. ✅ Login with valid credentials
2. ✅ Login with invalid credentials
3. ✅ Login with non-existent user
4. ✅ Get current user with valid token
5. ✅ Get current user with invalid token
6. ✅ Refresh access token
7. ✅ Logout

**How to Run:**
```bash
# Make sure MongoDB is running and server is started
node packages/server/scripts/testAuth.js
```

**Expected Output:**
```
========================================
AUTHENTICATION TEST SUITE
========================================

--- Login Tests ---
✓ Login with valid credentials
✓ Login with invalid credentials
✓ Login with non-existent user

--- Token Tests ---
✓ Get current user with valid token
✓ Get current user with invalid token
✓ Refresh access token

--- Logout Tests ---
✓ Logout

========================================
TEST RESULTS
========================================
Passed: 7
Failed: 0
Total:  7
========================================
```

**Prerequisites:**
- MongoDB running
- Server running on port 5000
- Admin user exists in database

---

### STEP 4: Employee Management Tests

**File:** `packages/server/scripts/testEmployees.js`  
**Tests:** 7  
**Purpose:** Test employee CRUD operations

**Test Cases:**
1. ✅ Create employee
2. ✅ Get all employees
3. ✅ Get employee by ID
4. ✅ Update employee
5. ✅ Search employees
6. ✅ Filter employees by role
7. ✅ Delete employee

**How to Run:**
```bash
node packages/server/scripts/testEmployees.js
```

**Expected Output:**
```
========================================
EMPLOYEE MANAGEMENT TEST SUITE
========================================

--- Create Tests ---
✓ Create employee

--- Read Tests ---
✓ Get all employees
✓ Get employee by ID

--- Update Tests ---
✓ Update employee

--- Search & Filter Tests ---
✓ Search employees
✓ Filter employees by role

--- Delete Tests ---
✓ Delete employee

========================================
TEST RESULTS
========================================
Passed: 7
Failed: 0
Total:  7
========================================
```

**Prerequisites:**
- MongoDB running
- Server running on port 5000
- Admin authentication token

---

### STEP 5: Journey Tracking Tests

**File:** `packages/server/scripts/testJourneys.js`  
**Tests:** 10  
**Purpose:** Test GPS-based journey tracking

**Test Cases:**
1. ✅ Start journey
2. ✅ Update journey location
3. ✅ End journey
4. ✅ Get journey by ID
5. ✅ Get all journeys
6. ✅ Get active journey
7. ✅ Cancel journey
8. ✅ Prevent multiple active journeys
9. ✅ Calculate distance with Google Maps API
10. ✅ Calculate distance with Haversine fallback

**How to Run:**
```bash
node packages/server/scripts/testJourneys.js
```

**Expected Output:**
```
========================================
JOURNEY TRACKING TEST SUITE
========================================

--- Journey Lifecycle Tests ---
✓ Start journey
✓ Update journey location
✓ End journey
✓ Get journey by ID
✓ Get all journeys
✓ Get active journey
✓ Cancel journey

--- Validation Tests ---
✓ Prevent multiple active journeys

--- Distance Calculation Tests ---
✓ Calculate distance with Google Maps API
✓ Calculate distance with Haversine fallback

========================================
TEST RESULTS
========================================
Passed: 10
Failed: 0
Total:  10
========================================
```

**Prerequisites:**
- MongoDB running
- Server running on port 5000
- User authentication token
- Google Maps API key configured (optional for fallback test)

---

### STEP 6: Expense Management Tests

**File:** `packages/server/scripts/testExpenses.js`  
**Tests:** 20  
**Purpose:** Test expense CRUD operations and variance calculation

**Test Cases:**
1. ✅ Create journey expense
2. ✅ Create non-journey expense
3. ✅ Get all expenses
4. ✅ Get expense by ID
5. ✅ Update expense
6. ✅ Delete expense
7. ✅ Filter by user
8. ✅ Filter by type
9. ✅ Filter by status
10. ✅ Filter by date range
11. ✅ Filter by variance category
12. ✅ Pagination
13. ✅ Calculate variance - low
14. ✅ Calculate variance - medium
15. ✅ Calculate variance - high
16. ✅ Prevent update of approved expense
17. ✅ Prevent update of rejected expense
18. ✅ Validate journey expense requires journeyId
19. ✅ Validate journey expense requires distance and rate
20. ✅ Search by description

**How to Run:**
```bash
node packages/server/scripts/testExpenses.js
```

**Expected Output:**
```
========================================
EXPENSE MANAGEMENT TEST SUITE
========================================

--- Create Tests ---
✓ Create journey expense
✓ Create non-journey expense

--- Read Tests ---
✓ Get all expenses
✓ Get expense by ID

--- Update Tests ---
✓ Update expense
✓ Prevent update of approved expense
✓ Prevent update of rejected expense

--- Delete Tests ---
✓ Delete expense

--- Filter Tests ---
✓ Filter by user
✓ Filter by type
✓ Filter by status
✓ Filter by date range
✓ Filter by variance category
✓ Search by description

--- Pagination Tests ---
✓ Pagination

--- Variance Tests ---
✓ Calculate variance - low
✓ Calculate variance - medium
✓ Calculate variance - high

--- Validation Tests ---
✓ Validate journey expense requires journeyId
✓ Validate journey expense requires distance and rate

========================================
TEST RESULTS
========================================
Passed: 20
Failed: 0
Total:  20
========================================
```

**Prerequisites:**
- MongoDB running
- Server running on port 5000
- User and admin authentication tokens
- Journey created for journey expense tests

---

### STEP 7: Approval Workflow Tests

**File:** `packages/server/scripts/testApprovals.js`  
**Tests:** 14  
**Purpose:** Test expense approval and rejection workflow

**Test Cases:**
1. ✅ Approve expense with option 1 (system distance)
2. ✅ Approve expense with option 2 (manual distance)
3. ✅ Approve expense with option 3 (admin distance)
4. ✅ Approve non-journey expense
5. ✅ Reject expense
6. ✅ Bulk approve expenses
7. ✅ Verify balance update after approval
8. ✅ Prevent approval by non-admin
9. ✅ Prevent approval of already approved expense
10. ✅ Prevent approval of rejected expense
11. ✅ Prevent rejection by non-admin
12. ✅ Prevent rejection without reason
13. ✅ Month lock enforcement for approval
14. ✅ Month lock enforcement for rejection

**How to Run:**
```bash
node packages/server/scripts/testApprovals.js
```

**Expected Output:**
```
========================================
APPROVAL WORKFLOW TEST SUITE
========================================

--- Approval Tests ---
✓ Approve expense with option 1 (system distance)
✓ Approve expense with option 2 (manual distance)
✓ Approve expense with option 3 (admin distance)
✓ Approve non-journey expense
✓ Verify balance update after approval

--- Rejection Tests ---
✓ Reject expense
✓ Prevent rejection without reason

--- Bulk Approval Tests ---
✓ Bulk approve expenses

--- Authorization Tests ---
✓ Prevent approval by non-admin
✓ Prevent rejection by non-admin

--- Validation Tests ---
✓ Prevent approval of already approved expense
✓ Prevent approval of rejected expense

--- Month Lock Tests ---
✓ Month lock enforcement for approval
✓ Month lock enforcement for rejection

========================================
TEST RESULTS
========================================
Passed: 14
Failed: 0
Total:  14
========================================
```

**Prerequisites:**
- MongoDB running
- Server running on port 5000
- Admin authentication token
- Pending expenses created
- User with advance balance

---

### STEP 8: File Upload Tests

**File:** `packages/server/scripts/testUploads.js`
**Tests:** 10
**Purpose:** Test file upload to Cloudinary

**Test Cases:**
1. ✅ Validate file size - valid (5MB)
2. ✅ Validate file size - invalid (15MB)
3. ✅ Validate file type - valid (image/jpeg)
4. ✅ Validate file type - invalid (application/exe)
5. ✅ Format file size (1024 bytes → "1 KB")
6. ✅ Upload image to Cloudinary
7. ✅ Upload with custom folder
8. ✅ Upload result has correct structure
9. ✅ Delete file from Cloudinary
10. ✅ Delete non-existent file

**How to Run:**
```bash
node packages/server/scripts/testUploads.js
```

**Expected Output:**
```
========================================
FILE UPLOAD TEST SUITE
========================================

--- Validation Tests ---
✓ Validate file size - valid
✓ Validate file size - invalid
✓ Validate file type - valid
✓ Validate file type - invalid
✓ Format file size

--- Cloudinary Upload Tests ---
✓ Upload image to Cloudinary
✓ Upload with custom folder
✓ Upload result has correct structure
✓ Delete file from Cloudinary
✓ Delete non-existent file

========================================
TEST RESULTS
========================================
Passed: 10
Failed: 0
Total:  10
========================================
```

**Prerequisites:**
- Cloudinary account configured
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env
- Internet connection for Cloudinary API

---

## 🚀 How to Run All Tests

### Sequential Execution

Run all tests in sequence:

```bash
# From project root
cd packages/server

# Run each test script
node scripts/testAuth.js
node scripts/testEmployees.js
node scripts/testJourneys.js
node scripts/testExpenses.js
node scripts/testApprovals.js
node scripts/testUploads.js
```

### Automated Test Runner (Future Enhancement)

Create a master test runner script:

```bash
# packages/server/scripts/runAllTests.js
const { exec } = require('child_process');
const path = require('path');

const tests = [
  'testAuth.js',
  'testEmployees.js',
  'testJourneys.js',
  'testExpenses.js',
  'testApprovals.js',
  'testUploads.js'
];

const runTest = (testFile) => {
  return new Promise((resolve, reject) => {
    exec(`node ${path.join(__dirname, testFile)}`, (error, stdout, stderr) => {
      console.log(stdout);
      if (error) {
        console.error(stderr);
        reject(error);
      } else {
        resolve();
      }
    });
  });
};

const runAllTests = async () => {
  console.log('Running all tests...\n');

  for (const test of tests) {
    console.log(`\n=== Running ${test} ===\n`);
    try {
      await runTest(test);
    } catch (error) {
      console.error(`Failed: ${test}`);
    }
  }

  console.log('\n=== All tests completed ===\n');
};

runAllTests();
```

---

## 📋 Test Execution Checklist

### Before Running Tests

- [ ] MongoDB is running
- [ ] Server is running on port 5000
- [ ] Environment variables configured in `.env`
- [ ] Admin user exists in database
- [ ] Cloudinary credentials configured (for upload tests)
- [ ] Google Maps API key configured (for journey tests)

### During Test Execution

- [ ] Monitor console output for errors
- [ ] Check for all tests passing
- [ ] Note any failed tests
- [ ] Review error messages

### After Test Execution

- [ ] Document test results
- [ ] Fix any failed tests
- [ ] Update this log with execution details
- [ ] Clean up test data if needed

---

## 🐛 Troubleshooting Common Test Failures

### Issue: "Connection refused" or "ECONNREFUSED"

**Cause:** Server is not running or wrong port

**Solution:**
```bash
# Start the server
cd packages/server
node src/server.js

# Or use nodemon for auto-restart
npx nodemon src/server.js
```

### Issue: "MongooseError: Operation buffering timed out"

**Cause:** MongoDB is not running

**Solution:**
```bash
# Start MongoDB
# On Windows:
net start MongoDB

# On macOS/Linux:
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Issue: "Invalid token" or "No token provided"

**Cause:** Authentication token expired or not generated

**Solution:**
- Test scripts should handle token generation
- Check if login test is passing first
- Verify JWT_SECRET in .env file

### Issue: "Cloudinary upload failed"

**Cause:** Invalid Cloudinary credentials or no internet

**Solution:**
- Verify CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env
- Check internet connection
- Verify Cloudinary account is active

### Issue: "Google Maps API error"

**Cause:** Invalid API key or quota exceeded

**Solution:**
- Verify GOOGLE_MAPS_API_KEY in .env
- Check Google Cloud Console for API status
- Verify billing is enabled
- Tests should fall back to Haversine calculation

### Issue: "Validation failed" errors

**Cause:** Test data doesn't match schema requirements

**Solution:**
- Review Joi schemas in validators.js
- Check model schemas in models/
- Ensure test data matches required fields

### Issue: "User not found" or "Resource not found"

**Cause:** Test data not created or cleaned up from previous run

**Solution:**
- Ensure test scripts create necessary data
- Check if previous test run left database in bad state
- Consider resetting test database

---

## 📊 Test Coverage Analysis

### Current Coverage

| Feature | Tests | Coverage |
|---------|-------|----------|
| Authentication | 7 tests | ✅ Complete |
| Employee Management | 7 tests | ✅ Complete |
| Journey Tracking | 10 tests | ✅ Complete |
| Expense Management | 20 tests | ✅ Complete |
| Approval Workflow | 14 tests | ✅ Complete |
| File Upload | 10 tests | ✅ Complete |

### Coverage Areas

**✅ Covered:**
- CRUD operations
- Validation (valid and invalid inputs)
- Authentication and authorization
- Error handling
- Business logic (variance, distance calculation)
- File operations
- Balance updates

**⏳ Future Coverage:**
- Advance payment operations (STEP 9)
- Admin dashboard and reports (STEP 10)
- Month locking operations
- Bulk operations
- Performance testing
- Load testing
- Security testing

---

## 🔄 Test Data Management

### Test Data Creation

Each test script should:
1. Create necessary test data at the beginning
2. Use the created data for tests
3. Clean up test data at the end (optional)

### Test Database

**Option 1: Use development database**
- Simple setup
- Risk of polluting development data

**Option 2: Use separate test database**
- Clean separation
- Requires additional configuration

**Recommended approach:**
```env
# .env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/fieldx

# .env.test
NODE_ENV=test
MONGODB_URI=mongodb://localhost:27017/fieldx_test
```

### Data Cleanup

**Manual cleanup:**
```javascript
// At end of test script
await User.deleteMany({ email: /test-/ });
await Expense.deleteMany({ description: /Test/ });
await Journey.deleteMany({ userId: testUserId });
```

**Automatic cleanup:**
```javascript
// Drop test database after tests
if (process.env.NODE_ENV === 'test') {
  await mongoose.connection.dropDatabase();
}
```

---

## 📝 Test Execution History

### Execution Log Template

```
Date: YYYY-MM-DD HH:MM
Test Script: testXXX.js
Environment: Development/Test
MongoDB: Running/Not Running
Server: Running/Not Running
Results: X passed, Y failed
Duration: Z seconds
Notes: Any observations or issues
```

### Example Entry

```
Date: 2025-11-16 15:30
Test Script: testAuth.js
Environment: Development
MongoDB: Running
Server: Running
Results: 7 passed, 0 failed
Duration: 3.2 seconds
Notes: All authentication tests passing successfully
```

---

## 🎯 Testing Best Practices

### 1. Test Independence
- Each test should be independent
- Don't rely on execution order
- Create necessary data in each test

### 2. Clear Test Names
- Use descriptive test names
- Indicate what is being tested
- Include expected outcome

### 3. Comprehensive Assertions
- Test all important aspects
- Verify response structure
- Check status codes
- Validate data types

### 4. Error Testing
- Test both success and failure cases
- Verify error messages
- Check error status codes

### 5. Cleanup
- Clean up test data
- Close connections
- Reset state

### 6. Documentation
- Document test purpose
- Explain complex test logic
- Note prerequisites

---

## 🚀 Next Steps for Testing

### For STEP 9 (Advance Payment)

Create `testAdvances.js` with tests for:
- Create advance payment
- Get all advances
- Get advance by ID
- Update advance
- Approve advance (admin only)
- Reject advance (admin only)
- Verify balance updates
- Filter by user, type, status
- Pagination

### For STEP 10 (Admin Dashboard)

Create `testReports.js` with tests for:
- Generate expense report
- Generate journey report
- Generate user report
- Filter reports by date range
- Export reports (CSV, PDF)
- Dashboard statistics

### For Future Steps

- Integration tests for complete workflows
- End-to-end tests for user journeys
- Performance tests for large datasets
- Security tests for authentication
- API contract tests

---

## 📞 Quick Reference

### Test Script Template

```javascript
/**
 * Test Script Template
 */

require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://72.61.227.176:5000/api';
let passed = 0;
let failed = 0;

const test = (name, fn) => {
  return async () => {
    try {
      await fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (error) {
      console.error(`✗ ${name}`);
      console.error(`  Error: ${error.message}`);
      failed++;
    }
  };
};

const runTests = async () => {
  console.log('\n========================================');
  console.log('TEST SUITE NAME');
  console.log('========================================\n');

  try {
    // Run tests here
    await test1();
    await test2();

    console.log('\n========================================');
    console.log('TEST RESULTS');
    console.log('========================================');
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total:  ${passed + failed}`);
    console.log('========================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (error) {
    console.error('\n✗ Test suite failed:', error.message);
    process.exit(1);
  }
};

runTests();
```

---

### STEP 9: Advance Payment Tests

**File:** `packages/server/scripts/testAdvances.js`
**Tests:** 12
**Purpose:** Test advance payment system and balance calculation

**Test Cases:**
1. ✅ Admin login
2. ✅ Create test employee
3. ✅ Add advance payment
4. ✅ Add advance with proof URL
5. ✅ Validate amount > 0
6. ✅ Get all advances
7. ✅ Get advances with filters
8. ✅ Get advance by ID
9. ✅ Get advance history for user
10. ✅ Pagination
11. ✅ Non-admin cannot add advance
12. ✅ Balance calculation accuracy

**How to Run:**
```bash
# Make sure MongoDB is running and server is started
node packages/server/scripts/testAdvances.js
```

**Expected Output:**
```
========================================
ADVANCE PAYMENT TEST SUITE
========================================
Passed: 12
Failed: 0
Total:  12
========================================
```

**Last Run:** 2025-11-16
**Result:** ⚠️ Server not running - Tests require server to be started first

**Notes:**
- Tests require server to be running on port 5000
- Tests create temporary data and clean up after execution
- Balance calculation test verifies: Total Advances - Total Approved Expenses = Current Balance

---

### STEP 10: Dashboard Tests

**File:** `packages/server/scripts/testDashboard.js`
**Tests:** 10
**Purpose:** Test dashboard statistics and aggregation queries

**Test Cases:**
1. ✅ Admin login
2. ✅ User login
3. ✅ Get admin dashboard
4. ✅ Top spenders data structure
5. ✅ Get user dashboard
6. ✅ Get monthly summary
7. ✅ Admin can access any user dashboard
8. ✅ User cannot access another user's dashboard
9. ✅ Non-admin cannot access admin dashboard
10. ✅ Invalid month/year validation

**How to Run:**
```bash
# Make sure MongoDB is running and server is started
node packages/server/scripts/testDashboard.js
```

**Expected Output:**
```
========================================
DASHBOARD TEST SUITE
========================================
Passed: 10
Failed: 0
Total:  10
========================================
```

**Last Run:** Not yet executed
**Result:** Pending

**Notes:**
- Tests require server to be running on port 5000
- Tests verify MongoDB aggregation queries
- Tests check role-based access control
- Tests validate chart-ready data formatting

---

**Status:** ✅ All test scripts created and ready for execution
**Next:** Start server and execute all tests, then document results in this log

## 🚀 How to Run All Tests

### Prerequisites

Before running any tests, ensure the following are set up:

1. **MongoDB is running**
   ```bash
   # If using Docker
   docker-compose up -d mongodb

   # Or if MongoDB is installed locally
   mongod

   # Verify MongoDB is running
   mongosh --eval "db.adminCommand('ping')"
   ```

2. **Environment variables are configured**
   - Ensure `packages/server/.env` file exists with all required variables
   - Copy from `.env.example` if needed
   - Required variables:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `JWT_REFRESH_SECRET`
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`
     - `GOOGLE_MAPS_API_KEY`

3. **Server must be started**
   ```bash
   # Open a terminal and start the server
   cd packages/server
   node src/server.js

   # Or use nodemon for auto-restart
   npm run dev

   # Server should start on port 5000
   # You should see: "Server running on port 5000"
   ```

### Running Tests

**IMPORTANT:** Keep the server running in one terminal, then open a **new terminal** to run tests.

#### Run Individual Test Suites

```bash
# From project root, run each test script:

# STEP 3: Authentication Tests (7 tests)
node packages/server/scripts/testAuth.js

# STEP 4: Employee Management Tests (7 tests)
node packages/server/scripts/testEmployees.js

# STEP 5: Journey Tracking Tests (10 tests)
node packages/server/scripts/testJourneys.js

# STEP 6: Expense Management Tests (20 tests)
node packages/server/scripts/testExpenses.js

# STEP 7: Approval Workflow Tests (14 tests)
node packages/server/scripts/testApprovals.js

# STEP 8: File Upload Tests (10 tests)
node packages/server/scripts/testUploads.js

# STEP 9: Advance Payment Tests (12 tests)
node packages/server/scripts/testAdvances.js

# STEP 10: Dashboard Statistics Tests (10 tests)
node packages/server/scripts/testDashboard.js
```

#### Run All Tests at Once

Create a test runner script to execute all tests sequentially:

```bash
# Create a file: packages/server/scripts/runAllTests.js
# Then run:
node packages/server/scripts/runAllTests.js
```

### Expected Total Results

- **Total Test Scripts:** 8
- **Total Tests:** 66
- **Expected Pass:** 66
- **Expected Fail:** 0

### Test Execution Checklist

Before running tests, verify:
- [ ] MongoDB is running and accessible
- [ ] Server is running on port 5000
- [ ] `.env` file is configured with all required variables
- [ ] No other process is using port 5000
- [ ] You have a stable internet connection (for Google Maps API tests)

### Troubleshooting Test Failures

**If tests fail with "ECONNREFUSED":**
- Server is not running - start the server first
- Check if port 5000 is available: `netstat -ano | findstr :5000` (Windows) or `lsof -i :5000` (Mac/Linux)

**If tests fail with "MongoDB connection error":**
- MongoDB is not running - start MongoDB
- Check MongoDB URI in `.env` file
- Verify MongoDB is accessible: `mongosh`

**If tests fail with "Unauthorized" or "Invalid token":**
- This is expected for some test cases (they test authentication failures)
- Check the test output - these should be marked as "passed" tests

**If tests fail with "Google Maps API error":**
- Check `GOOGLE_MAPS_API_KEY` in `.env`
- Verify the API key has Distance Matrix API enabled
- Check if you have API quota remaining

**If tests fail with "Cloudinary error":**
- Check Cloudinary credentials in `.env`
- Verify Cloudinary account is active
- Check if upload quota is available

### Recording Test Results

After running tests, record the results in this file:

1. Update the "Last Run" column in the Test Summary table
2. Note any failures or issues
3. Document any environment-specific problems
4. Update the test status (✅ Passed / ❌ Failed)

### Future Testing Sessions

For new chat sessions or future testing:
1. Always read this section first
2. Follow the prerequisites checklist
3. Start server before running tests
4. Run tests in a separate terminal
5. Record results in this file
6. Update documentation if tests reveal issues

---

## 🌐 STEP 12: React Admin Approval Interface Testing

**Component:** Web Admin Approval Interface
**Location:** `packages/web-admin/src/pages/Approvals.jsx`
**Purpose:** Test expense approval interface with variance filtering and bulk operations

### Prerequisites
- ✅ Backend server running on http://72.61.227.176:5000
- ✅ MongoDB running with test data
- ✅ Web admin app running: `cd packages/web-admin && npm run dev`
- ✅ Admin user credentials available
- ✅ Test expenses with various variance levels in database

### Manual Test Cases

#### 1. Access Control
- [ ] Navigate to http://localhost:5173/approvals
- [ ] Verify redirect to login if not authenticated
- [ ] Login with admin credentials
- [ ] Verify access to approvals page
- [ ] Login with non-admin user
- [ ] Verify access denied message

#### 2. Expense List Display
- [ ] Verify expense table loads correctly
- [ ] Check all columns display: Employee, Date, Type, Distances, Variance, Amount, Status
- [ ] Verify variance badges show correct colors (green ≤10%, yellow 10-20%, red >20%)
- [ ] Verify status badges display correctly

#### 3. Filtering
- [ ] Test date range filter (start date, end date)
- [ ] Test employee dropdown filter
- [ ] Test variance filter (All / ≤10% / 10-20% / >20%)
- [ ] Test status filter (All / Pending / Approved / Rejected)
- [ ] Verify filters apply correctly
- [ ] Verify filter combinations work

#### 4. Expense Detail Modal
- [ ] Click on expense row
- [ ] Verify modal opens with expense details
- [ ] For journey expenses:
  - [ ] Verify journey map displays
  - [ ] Verify start/end addresses show
  - [ ] Verify distance comparison table shows 3 options
  - [ ] Test radio button selection for distance options
  - [ ] Test admin distance override input
- [ ] Verify proof attachments display
- [ ] Verify image previews work
- [ ] Test admin notes textarea

#### 5. Approval Actions
- [ ] Select Option 1 (System distance)
- [ ] Add admin notes (optional)
- [ ] Click Approve button
- [ ] Verify success message
- [ ] Verify expense status updates to "approved"
- [ ] Verify modal closes
- [ ] Verify list refreshes

#### 6. Rejection Actions
- [ ] Open expense detail modal
- [ ] Click Reject button without notes
- [ ] Verify validation error (notes required)
- [ ] Add admin notes
- [ ] Click Reject button
- [ ] Verify confirmation dialog
- [ ] Confirm rejection
- [ ] Verify success message
- [ ] Verify expense status updates to "rejected"

#### 7. Bulk Approve
- [ ] Set variance filter to "≤10%"
- [ ] Select multiple expenses with checkboxes
- [ ] Verify bulk approve button is enabled
- [ ] Click bulk approve button
- [ ] Verify confirmation dialog
- [ ] Confirm bulk approval
- [ ] Verify success message
- [ ] Verify all selected expenses are approved
- [ ] Change variance filter to "10-20%"
- [ ] Verify bulk approve button is disabled

#### 8. Responsive Design
- [ ] Test on desktop (1920x1080)
- [ ] Test on tablet (768x1024)
- [ ] Test on mobile (375x667)
- [ ] Verify table scrolls horizontally on mobile
- [ ] Verify modal adapts to screen size

### Expected Results
- ✅ All filters work correctly
- ✅ Variance color coding is accurate
- ✅ Modal displays all expense information
- ✅ Approve/Reject actions work
- ✅ Bulk approve only enabled for ≤10% variance
- ✅ Responsive design works on all screen sizes

### Test Data Requirements
Create test expenses with:
- Various variance levels (0%, 5%, 15%, 25%)
- Different statuses (pending, approved, rejected)
- Journey and non-journey types
- Multiple employees
- Proof attachments (images and documents)

---

## 📱 STEP 13: React Native Journey Tracking Testing

**Component:** Mobile Journey Tracking Screen
**Location:** `packages/mobile/src/screens/JourneyScreen.jsx`
**Purpose:** Test GPS-based journey tracking on mobile devices

### Prerequisites
- ✅ Backend server running on http://72.61.227.176:5000
- ✅ MongoDB running
- ✅ Expo CLI installed: `npm install -g expo-cli`
- ✅ Physical device with Expo Go app (recommended for GPS testing)
- ✅ Mobile app dependencies installed: `cd packages/mobile && npm install`
- ✅ .env file configured with API_BASE_URL

### Setup
```bash
# Navigate to mobile package
cd packages/mobile

# Install dependencies
npm install

# Start Expo development server
npm start

# Scan QR code with Expo Go app on physical device
```

### Manual Test Cases

#### 1. GPS Permission Handling
- [ ] Open app on device
- [ ] Navigate to Journey screen
- [ ] Verify GPS permission prompt appears
- [ ] Deny permission
- [ ] Verify "Permission Required" message displays
- [ ] Click "Grant Permission" button
- [ ] Grant permission
- [ ] Verify permission granted message

#### 2. GPS Status Detection
- [ ] Disable GPS/Location Services on device
- [ ] Open Journey screen
- [ ] Verify "GPS Turned Off" warning displays
- [ ] Click "Open Settings" button
- [ ] Verify device settings open
- [ ] Enable GPS/Location Services
- [ ] Return to app
- [ ] Verify GPS status shows "Enabled"

#### 3. Start Journey Flow
- [ ] Ensure GPS is enabled and permission granted
- [ ] Click "Start Journey" button
- [ ] Verify loading indicator appears
- [ ] Verify journey starts successfully
- [ ] Verify start location displays
- [ ] Verify start address displays (reverse geocoded)
- [ ] Verify GPS coordinates display
- [ ] Verify "Journey in Progress" badge shows

#### 4. Active Journey Display
- [ ] Verify start location section shows:
  - [ ] Start address
  - [ ] GPS coordinates (latitude, longitude)
- [ ] Verify manual distance input field displays
- [ ] Test entering manual distance
- [ ] Verify hint text displays

#### 5. End Journey Flow
- [ ] Move to a different location (or wait for GPS to update)
- [ ] Click "End Journey" button
- [ ] Verify loading indicator appears
- [ ] Verify journey ends successfully
- [ ] Verify success message displays
- [ ] Verify distance calculation shows
- [ ] Verify state resets after confirmation

#### 6. GPS Status Indicator
- [ ] Verify GPS status card displays
- [ ] Verify "Location Services: Enabled" shows
- [ ] Verify current latitude displays
- [ ] Verify current longitude displays
- [ ] Disable GPS
- [ ] Verify status updates to "Disabled"

#### 7. Error Handling
- [ ] Start journey without GPS permission
- [ ] Verify error message displays
- [ ] Start journey with GPS disabled
- [ ] Verify error message displays
- [ ] Test with no network connection
- [ ] Verify appropriate error handling

#### 8. API Integration
- [ ] Start and end a journey
- [ ] Check backend database
- [ ] Verify journey record created
- [ ] Verify start/end locations saved
- [ ] Verify system distance calculated
- [ ] Verify manual distance saved (if provided)

### Expected Results
- ✅ GPS permission requests work correctly
- ✅ GPS status detection is accurate
- ✅ Start/End journey flow works smoothly
- ✅ Location tracking is accurate
- ✅ Reverse geocoding provides addresses
- ✅ Distance calculation is correct
- ✅ API integration works
- ✅ Error handling is user-friendly

### Test Data Requirements
- Physical device with GPS capability
- Ability to move between locations (or use GPS simulation)
- Network connection for API calls
- Valid user credentials

---

## 📤 STEP 14: React Native Expense Form & File Upload Testing

**Component:** Mobile Expense Submission Screen
**Location:** `packages/mobile/src/screens/ExpenseScreen.jsx`
**Purpose:** Test expense form with file uploads and offline queue

### Prerequisites
- ✅ Backend server running on http://72.61.227.176:5000
- ✅ MongoDB running
- ✅ Mobile app running on physical device (for camera/gallery access)
- ✅ Camera and photo library permissions available

### Manual Test Cases

#### 1. Form Display
- [ ] Navigate to Expense screen
- [ ] Verify category picker displays (Food/Accessories/Other)
- [ ] Verify description textarea displays
- [ ] Verify amount input displays
- [ ] Verify file uploader displays
- [ ] Verify network status banner displays

#### 2. Category Selection
- [ ] Click category picker
- [ ] Verify dropdown opens
- [ ] Select "Food"
- [ ] Verify selection updates
- [ ] Test "Accessories" and "Other" categories

#### 3. Camera Capture
- [ ] Click "Camera" button
- [ ] Verify camera permission request (if first time)
- [ ] Grant camera permission
- [ ] Capture a photo
- [ ] Verify photo appears in file list
- [ ] Verify image is compressed
- [ ] Verify thumbnail displays

#### 4. Gallery Selection
- [ ] Click "Gallery" button
- [ ] Verify photo library permission request (if first time)
- [ ] Grant photo library permission
- [ ] Select a photo from gallery
- [ ] Verify photo appears in file list
- [ ] Verify image is compressed
- [ ] Verify thumbnail displays

#### 5. Document Picker
- [ ] Click "Document" button
- [ ] Select a PDF file
- [ ] Verify document appears in file list
- [ ] Verify document icon displays
- [ ] Verify file name displays

#### 6. File Management
- [ ] Upload 5 files (max limit)
- [ ] Verify upload buttons are disabled
- [ ] Verify file count shows "5 / 5"
- [ ] Click remove button on a file
- [ ] Verify file is removed
- [ ] Verify upload buttons are enabled again
- [ ] Verify file count updates

#### 7. Form Validation
- [ ] Click "Submit Expense" without filling form
- [ ] Verify validation error for category
- [ ] Select category
- [ ] Click submit without description
- [ ] Verify validation error for description
- [ ] Enter description
- [ ] Click submit without amount
- [ ] Verify validation error for amount
- [ ] Enter amount
- [ ] Click submit without files
- [ ] Verify validation error for proof documents

#### 8. Online Submission
- [ ] Ensure device is online
- [ ] Fill all form fields
- [ ] Upload at least one file
- [ ] Click "Submit Expense"
- [ ] Verify loading indicator appears
- [ ] Verify files upload to server
- [ ] Verify expense is created
- [ ] Verify success message displays
- [ ] Verify form resets

#### 9. Offline Queue
- [ ] Enable airplane mode on device
- [ ] Verify network status banner shows "Offline"
- [ ] Fill expense form
- [ ] Upload files
- [ ] Click "Save Offline"
- [ ] Verify expense saved to offline queue
- [ ] Verify success message displays
- [ ] Disable airplane mode
- [ ] Wait for auto-sync
- [ ] Verify expense is submitted to server
- [ ] Check backend database for expense

#### 10. Image Compression
- [ ] Upload a large image (>5MB)
- [ ] Verify image is compressed
- [ ] Check file size is reduced
- [ ] Verify image quality is acceptable
- [ ] Verify upload completes successfully

#### 11. Error Handling
- [ ] Submit expense with network error
- [ ] Verify error message displays
- [ ] Verify option to save offline
- [ ] Test file upload failure
- [ ] Verify appropriate error handling

#### 12. Form Reset
- [ ] Fill expense form
- [ ] Upload files
- [ ] Click "Reset Form" button
- [ ] Verify all fields are cleared
- [ ] Verify files are removed
- [ ] Verify form is ready for new entry

### Expected Results
- ✅ All form inputs work correctly
- ✅ File upload (camera/gallery/documents) works
- ✅ Image compression reduces file size
- ✅ Form validation prevents invalid submissions
- ✅ Online submission works
- ✅ Offline queue saves and syncs
- ✅ Network status detection is accurate
- ✅ Error handling is user-friendly
- ✅ Form reset works correctly

### Test Data Requirements
- Physical device with camera
- Sample photos in gallery
- Sample PDF documents
- Network connection (and ability to toggle)
- Valid user credentials

---

## 📝 Testing Notes for STEPS 12-14

### Important Considerations

1. **STEP 12 (Web Admin):**
   - Requires backend server running
   - Requires test data in MongoDB
   - Best tested on desktop browser
   - Google Maps API key needed for journey maps

2. **STEP 13 (Mobile Journey):**
   - **MUST test on physical device** (GPS required)
   - Simulators/emulators may not provide accurate GPS
   - Requires outdoor testing for best results
   - Network connection needed for API calls

3. **STEP 14 (Mobile Expense):**
   - **MUST test on physical device** (camera/gallery required)
   - Requires camera and photo library permissions
   - Test offline mode by enabling airplane mode
   - Verify auto-sync when back online

### Test Execution Order

**Recommended order for comprehensive testing:**

1. **Backend Tests** (STEPS 3-10)
   - Start MongoDB
   - Start backend server
   - Run all test scripts
   - Verify all endpoints work

2. **Web Admin Tests** (STEPS 11-12)
   - Start backend server
   - Start web admin dev server
   - Test login and authentication
   - Test approval interface

3. **Mobile App Tests** (STEPS 13-14)
   - Start backend server
   - Start Expo dev server
   - Test on physical device
   - Test journey tracking
   - Test expense submission
   - Test offline mode

### Recording Test Results

After running tests, update this file with:
- Date and time of test execution
- Test environment (OS, browser, device)
- Pass/fail status for each test case
- Any issues or bugs discovered
- Screenshots or logs if needed

**Example:**
```
## Test Execution: 2025-11-16

### STEP 12: Web Admin Approval Interface
- **Date:** 2025-11-16 14:30
- **Environment:** Windows 11, Chrome 120
- **Status:** ✅ All tests passed
- **Issues:** None
- **Notes:** Tested with 50 test expenses, all features working correctly

### STEP 13: Mobile Journey Tracking
- **Date:** 2025-11-16 15:00
- **Environment:** iPhone 13, iOS 17.1, Expo Go
- **Status:** ✅ All tests passed
- **Issues:** None
- **Notes:** GPS accuracy excellent, reverse geocoding working

### STEP 14: Mobile Expense Form
- **Date:** 2025-11-16 15:30
- **Environment:** iPhone 13, iOS 17.1, Expo Go
- **Status:** ✅ All tests passed
- **Issues:** None
- **Notes:** Image compression working well, offline queue synced successfully
```

---

**End of Test Execution Log**
