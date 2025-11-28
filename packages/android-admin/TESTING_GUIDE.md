# Android Admin Testing Guide

**Version**: 2.0.0  
**Date**: November 25, 2024  
**Status**: Phase 5 - Testing & Verification

---

## 📋 Pre-Testing Setup

### 1. Install Dependencies

```bash
cd packages/android-admin
npm install
```

### 2. Configure API URL

Edit `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://YOUR_SERVER_IP:5000/api';

// For Android Emulator:
const API_BASE_URL = 'http://10.0.2.2:5000/api';

// For Physical Device (same network):
const API_BASE_URL = 'http://192.168.1.100:5000/api';
```

### 3. Ensure Backend is Running

```bash
cd packages/server
npm start
```

### 4. Start Development Server

```bash
cd packages/android-admin
npm start
```

---

## 🧪 Testing Checklist

### Phase 1: Authentication Testing

#### Test 1.1: Admin Login (Should Work) ✅
- **Credentials**: Admin user (role === 'admin')
- **Expected**: Login successful, navigate to Dashboard
- **Steps**:
  1. Enter admin email and password
  2. Tap "Login"
  3. Verify navigation to Dashboard
  4. Verify drawer menu is accessible

#### Test 1.2: SuperAdmin Login (Should Work) ✅
- **Credentials**: SuperAdmin user (role === 'superadmin')
- **Expected**: Login successful, navigate to Dashboard
- **Steps**:
  1. Enter superadmin email and password
  2. Tap "Login"
  3. Verify navigation to Dashboard
  4. Verify all menu items are visible

#### Test 1.3: User Login (Should Block) ❌
- **Credentials**: Regular user (role === 'user')
- **Expected**: Error message "Access restricted to admin users"
- **Steps**:
  1. Enter user email and password
  2. Tap "Login"
  3. Verify alert shows "Access restricted to admin users"
  4. Verify user stays on login screen

#### Test 1.4: Invalid Credentials ❌
- **Credentials**: Invalid email/password
- **Expected**: Error message "Invalid credentials"
- **Steps**:
  1. Enter invalid credentials
  2. Tap "Login"
  3. Verify error alert
  4. Verify user stays on login screen

#### Test 1.5: Logout
- **Expected**: Clear credentials and return to login
- **Steps**:
  1. Login successfully
  2. Tap logout button
  3. Verify navigation to login screen
  4. Verify credentials are cleared

---

### Phase 2: Dashboard Testing

#### Test 2.1: Dashboard Stats Display
- **Expected**: Display KPIs correctly
- **Steps**:
  1. Navigate to Dashboard
  2. Verify "Total Expenses" shows correct count
  3. Verify "Pending Approvals" shows correct count
  4. Verify "Total Journeys" shows correct count
  5. Verify "Active Users" shows correct count

#### Test 2.2: Quick Actions
- **Expected**: Navigate to correct screens
- **Steps**:
  1. Tap "Approve Expenses" → Navigate to Expenses screen
  2. Tap "Manage Users" → Navigate to Users screen
  3. Tap "Generate Reports" → Navigate to Reports screen
  4. Tap "Settings" → Navigate to Settings screen

#### Test 2.3: Pull-to-Refresh
- **Expected**: Refresh dashboard data
- **Steps**:
  1. Pull down on dashboard
  2. Verify loading indicator
  3. Verify stats update

---

### Phase 3: User Management Testing

#### Test 3.1: View Users List
- **Expected**: Display all users
- **Steps**:
  1. Navigate to Users screen
  2. Verify users list displays
  3. Verify user cards show name, email, role, status

#### Test 3.2: Search Users
- **Expected**: Filter users by name/email
- **Steps**:
  1. Enter search query
  2. Verify filtered results
  3. Clear search
  4. Verify all users display again

#### Test 3.3: View User Details
- **Expected**: Navigate to user detail screen
- **Steps**:
  1. Tap on a user card
  2. Verify navigation to UserDetail screen
  3. Verify user information displays correctly

#### Test 3.4: Edit User
- **Expected**: Update user information
- **Steps**:
  1. Navigate to user detail
  2. Tap edit button
  3. Modify user information
  4. Tap save
  5. Verify success message
  6. Verify changes persist

#### Test 3.5: Delete User
- **Expected**: Delete user with confirmation
- **Steps**:
  1. Tap delete button on user card
  2. Verify confirmation alert
  3. Tap "Delete"
  4. Verify success message
  5. Verify user removed from list

#### Test 3.6: Pull-to-Refresh Users
- **Expected**: Refresh users list
- **Steps**:
  1. Pull down on users list
  2. Verify loading indicator
  3. Verify list updates

---

### Phase 4: Expense Approval Testing

#### Test 4.1: View Expenses List
- **Expected**: Display expenses with filtering
- **Steps**:
  1. Navigate to Expenses screen
  2. Verify expenses list displays
  3. Test filter tabs (All/Pending/Approved/Rejected)

#### Test 4.2: View Expense Details
- **Expected**: Display expense information
- **Steps**:
  1. Tap on expense card
  2. Verify expense details display
  3. Verify expense type, amount, user, date, status

#### Test 4.3: Approve Expense
- **Expected**: Approve pending expense
- **Steps**:
  1. Navigate to pending expense detail
  2. Tap "Approve" button
  3. Verify success message
  4. Verify status changes to "approved"
  5. Verify expense removed from pending list

#### Test 4.4: Reject Expense
- **Expected**: Reject pending expense
- **Steps**:
  1. Navigate to pending expense detail
  2. Tap "Reject" button
  3. Enter rejection remarks (optional)
  4. Verify success message
  5. Verify status changes to "rejected"

---

### Phase 5: Journey Approval Testing

(Similar tests as Expense Approval)

---

### Phase 6: Report Generation Testing

#### Test 6.1: Generate Excel Report
- **Expected**: Download Excel file
- **Steps**:
  1. Navigate to Reports screen
  2. Tap "Download Excel"
  3. Verify loading indicator
  4. Verify file download/share dialog
  5. Verify file can be opened

#### Test 6.2: Generate CSV Report
- **Expected**: Download CSV file
- **Steps**:
  1. Navigate to Reports screen
  2. Tap "Download CSV"
  3. Verify loading indicator
  4. Verify file download/share dialog
  5. Verify file can be opened

---

### Phase 7: Settings Testing

#### Test 7.1: View Settings
- **Expected**: Display current settings
- **Steps**:
  1. Navigate to Settings screen
  2. Verify rate per KM displays
  3. Verify cost per machine visit displays

#### Test 7.2: Update Settings
- **Expected**: Update settings values
- **Steps**:
  1. Modify rate per KM
  2. Modify cost per machine visit
  3. Tap "Save Settings"
  4. Verify success message
  5. Verify changes persist

---

### Phase 8: Device Testing

#### Test 8.1: Android Emulator
- [ ] Test on Android emulator
- [ ] Verify all features work
- [ ] Check performance

#### Test 8.2: Physical Android Phone
- [ ] Test on physical device
- [ ] Verify all features work
- [ ] Check performance
- [ ] Test different screen sizes

#### Test 8.3: Android Tablet
- [ ] Test on tablet
- [ ] Verify responsive layout
- [ ] Check drawer navigation

---

## 📊 Testing Progress

| Category | Tests | Passed | Failed | Status |
|----------|-------|--------|--------|--------|
| Authentication | 5 | 0 | 0 | ⏳ Pending |
| Dashboard | 3 | 0 | 0 | ⏳ Pending |
| User Management | 6 | 0 | 0 | ⏳ Pending |
| Expense Approval | 4 | 0 | 0 | ⏳ Pending |
| Journey Approval | 4 | 0 | 0 | ⏳ Pending |
| Reports | 2 | 0 | 0 | ⏳ Pending |
| Settings | 2 | 0 | 0 | ⏳ Pending |
| Devices | 3 | 0 | 0 | ⏳ Pending |
| **TOTAL** | **29** | **0** | **0** | **⏳ Pending** |

---

## 🐛 Known Issues

(To be filled during testing)

---

## ✅ Testing Sign-off

- [ ] All authentication tests passed
- [ ] All CRUD operations tested
- [ ] All approval workflows tested
- [ ] Report generation tested
- [ ] Settings management tested
- [ ] Tested on emulator
- [ ] Tested on physical device
- [ ] Performance acceptable
- [ ] No critical bugs found

**Tested By**: _______________  
**Date**: _______________  
**Approved By**: _______________  
**Date**: _______________

