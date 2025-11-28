# Unimplemented and Half-Done Features

**Last Updated:** 2025-11-24  
**Status:** Comprehensive analysis of incomplete features

---

## 🚧 Web Admin - Placeholder Pages

### 1. **Expenses Page** (`packages/web-admin/src/App.jsx` line 18)
- **Status:** ❌ Placeholder only
- **Current Implementation:** Shows "Expense management coming soon..." message
- **Expected Functionality:** 
  - View all expenses (journey and non-journey types)
  - Filter by type, date, employee
  - CRUD operations for expenses
  - Expense detail view
- **File:** `packages/web-admin/src/App.jsx` (inline placeholder component)

### 2. **Advances Page** (`packages/web-admin/src/App.jsx` line 19)
- **Status:** ❌ Placeholder only
- **Current Implementation:** Shows "Advance management coming soon..." message
- **Expected Functionality:**
  - View all advance payments
  - Add new advances to employees
  - View advance history per employee
  - Upload proof documents
  - Track advance balance deductions
- **File:** `packages/web-admin/src/App.jsx` (inline placeholder component)

### 3. **Reports Page** (`packages/web-admin/src/App.jsx` line 20)
- **Status:** ❌ Placeholder only
- **Current Implementation:** Shows "Reports and analytics coming soon..." message
- **Expected Functionality:**
  - Monthly expense reports
  - Employee-wise expense summaries
  - Journey analytics
  - Variance reports
  - Export to PDF/Excel
  - Date range filtering
- **File:** `packages/web-admin/src/App.jsx` (inline placeholder component)

---

## 📱 Mobile App - Known Issues

### 4. **Legacy Journey Handling** (`packages/mobile/src/screens/JourneyScreen.jsx` lines 76-77)
- **Status:** ⚠️ Workaround in place
- **Current Implementation:** 
  ```javascript
  // Filter out legacy journeys without names (TODO: Remove this filter once all journeys have names)
  const validJourneys = activeJourneysData.filter(j => j.name);
  ```
- **Issue:** Old journeys in database may not have the `name` field
- **Workaround:** Filtering out journeys without names
- **Proper Fix Needed:** 
  - Database migration to add default names to legacy journeys
  - Or handle display of journeys without names gracefully
- **File:** `packages/mobile/src/screens/JourneyScreen.jsx`

---

## 🔧 Backend - Missing Features

### 5. **Month Lock Management UI**
- **Status:** ⚠️ Backend complete, no UI
- **Backend Implementation:** ✅ Complete
  - Model: `packages/server/src/models/MonthLock.js`
  - Schema includes lock/unlock functionality
  - Summary tracking at closure
- **Missing:** 
  - Web admin UI for locking/unlocking months
  - API routes for month lock operations (no routes found in `packages/server/src/routes/`)
  - Controller for month lock operations
- **Impact:** Admins cannot lock months to prevent retroactive changes

### 6. **Audit Log Viewer**
- **Status:** ⚠️ Backend complete, no UI
- **Backend Implementation:** ✅ Complete
  - Model: `packages/server/src/models/Audit.js`
  - Audit logging in controllers (login, logout, expense approval, etc.)
- **Missing:**
  - Web admin UI to view audit logs
  - API routes to query audit logs
  - Filtering by action, user, date range
- **Impact:** Cannot view system audit trail through UI

---

## 📊 Partially Implemented Features

### 7. **Expense Filtering in Web Admin**
- **Status:** ⚠️ Partially implemented
- **Implemented:**
  - Variance-based filtering (Green/Yellow/Red) in Approvals page
  - Employee filtering in Approvals page
  - Date range filtering in Approvals page
- **Missing:**
  - Expense type filtering (journey/food/accessories/other)
  - Amount range filtering
  - GPS status filtering
  - Journey name search
- **File:** `packages/web-admin/src/pages/Approvals.jsx`

### 8. **File Upload Validation**
- **Status:** ⚠️ Basic validation only
- **Current Implementation:**
  - File type checking (images, PDFs, DOCs)
  - Image compression in mobile app
- **Missing:**
  - File size limits enforcement on backend
  - Virus scanning
  - Duplicate file detection
  - File format validation on backend
- **Files:** 
  - `packages/mobile/src/components/FileUploader.jsx`
  - `packages/server/src/middleware/fileUpload.js`

---

## 🔐 Security & Configuration

### 9. **Registration Endpoint Security**
- **Status:** ⚠️ Security concern noted
- **Current Implementation:** Public registration endpoint
- **Security Note:** Comment in code states "should be restricted in production"
- **File:** `packages/server/src/routes/auth.js` line 57
- **Recommendation:** Add admin-only middleware or disable in production

### 10. **Environment Variable Validation**
- **Status:** ⚠️ No validation
- **Current Implementation:** Environment variables loaded via dotenv
- **Missing:**
  - Startup validation of required env vars
  - Graceful error messages for missing config
  - Default values for optional configs
- **Impact:** Server may start with incomplete configuration

---

## 📝 Documentation Gaps

### 11. **API Documentation Completeness**
- **Status:** ⚠️ Partially documented
- **Documented APIs:**
  - ✅ Expenses (`docs/API_EXPENSES.md`)
  - ✅ Advances (`docs/API_ADVANCES.md`)
  - ✅ Authentication (`docs/API_AUTH.md`)
  - ✅ Employees (`docs/API_EMPLOYEES.md`)
- **Missing Documentation:**
  - ❌ Journeys API endpoints
  - ❌ Dashboard API endpoints
  - ❌ Upload API endpoints
  - ❌ Request/response examples for all endpoints

---

## 🎯 Summary

| Category | Total | Complete | Incomplete | Placeholder |
|----------|-------|----------|------------|-------------|
| Web Admin Pages | 8 | 5 | 0 | 3 |
| Mobile Screens | 7 | 7 | 0 | 0 |
| Backend Models | 6 | 6 | 0 | 0 |
| Backend Routes | 7 | 7 | 0 | 0 |
| UI Features | - | - | 4 | - |

**Overall Completion:** ~85%

**Critical Missing Features:**
1. Expenses page in web admin
2. Advances page in web admin  
3. Reports page in web admin
4. Month lock management UI
5. Audit log viewer

**Minor Issues:**
1. Legacy journey name handling
2. Registration endpoint security
3. Enhanced file validation
4. Environment variable validation

