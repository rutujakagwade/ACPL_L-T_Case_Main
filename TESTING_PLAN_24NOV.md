# Testing Plan - 24 November 2024 Implementation

**Version:** 2.0.0  
**Date:** 2024-11-24  
**Status:** Ready for Testing

---

## 🎯 Testing Objectives

Verify that all new features in v2.0.0 work correctly and maintain backward compatibility with existing data.

---

## ✅ Critical Tests (Execute Immediately)

### 1. Backend API Tests

#### Settings API
- [ ] **GET /api/settings** - Retrieve all settings
- [ ] **GET /api/settings/RATE_PER_KM** - Get rate per KM
- [ ] **GET /api/settings/COST_PER_MACHINE_VISIT** - Get cost per machine visit
- [ ] **PUT /api/settings/RATE_PER_KM** - Update rate per KM (test with value 10)
- [ ] **PUT /api/settings/COST_PER_MACHINE_VISIT** - Update cost per machine (test with value 150)
- [ ] **POST /api/settings/initialize** - Initialize default settings
- [ ] Verify admin-only access (test with user role - should fail)
- [ ] Verify authentication required (test without token - should fail)

#### Journey API (Enhanced)
- [ ] **POST /api/journeys/start** - Create journey with new fields:
  - customerName: "Test Customer"
  - natureOfWork: "Testing new journey fields"
  - typeOfVisit: "sales_call"
- [ ] **POST /api/journeys/start** - Create machine visit journey:
  - typeOfVisit: "machine_visit"
  - numberOfMachines: 5
  - Verify machineVisitCost is calculated (5 × costPerMachineVisit)
- [ ] **PUT /api/journeys/:id/end** - End journey and verify siteLocation is captured
- [ ] **GET /api/journeys/:id** - Verify all new fields are returned
- [ ] Test backward compatibility - old journeys without new fields should still work

#### Expense API (Enhanced)
- [ ] **POST /api/expenses** - Create general expense:
  - expenseCategory: "general"
  - type: "food"
  - amount: 500
- [ ] **POST /api/expenses** - Create journey expense:
  - expenseCategory: "journey"
  - type: "tickets"
  - journeyId: <valid journey ID>
  - amount: 300
- [ ] **POST /api/expenses** - Test all 11 new expense types
- [ ] Verify journeyId validation (should fail if category is "journey" but no journeyId)
- [ ] Test backward compatibility - old expenses should still work

#### Report API (Enhanced)
- [ ] **POST /api/reports/generate** - Generate Excel report:
  - Verify 12-column format
  - Verify expense type grouping
  - Verify grand total row
  - Verify footer notes
  - Verify dynamic rate per KM is used
- [ ] **POST /api/reports/generate** - Generate CSV report:
  - Verify 12-column format matches Excel
- [ ] Test with date range filter
- [ ] Test with employee filter
- [ ] Verify calculations:
  - Travelling Amount = sum of tickets + car_rental + toll
  - Site Expenses = sum of courier + local_purchase + transport_charges + office_expense
  - Lodging ROOM = sum of lodging
  - Petrol Expense = Total KM × Rate per KM
  - Other Expense = sum of food + others + fuel

---

### 2. Web Admin Tests

#### Admin Settings Page
- [ ] Navigate to `/settings` route
- [ ] Verify settings page loads
- [ ] Verify current values are displayed
- [ ] Edit Rate per KM - change to 10, save, verify success message
- [ ] Edit Cost per Machine Visit - change to 150, save, verify success message
- [ ] Refresh page - verify new values persist
- [ ] Test validation - try negative number (should fail)
- [ ] Test validation - try non-number (should fail)

---

### 3. Mobile App Tests (Manual)

#### Journey Screen
- [ ] Open Journey screen
- [ ] Start new journey
- [ ] Verify all new fields are present:
  - Customer Name input
  - Nature of Work multiline input
  - Type of Visit dropdown
- [ ] Select "Machine Visit" from Type of Visit
- [ ] Verify Number of Machines dropdown appears (1-10)
- [ ] Select 3 machines
- [ ] Complete journey
- [ ] Verify journey is created with all fields

#### Expense Screen
- [ ] Open Expense screen
- [ ] Verify Expense Category dropdown is present
- [ ] Select "General Expense"
- [ ] Verify all 11 expense types are available
- [ ] Create general expense with type "Food"
- [ ] Select "Journey Expense"
- [ ] Verify Journey selection dropdown appears
- [ ] Select a journey
- [ ] Create journey expense with type "Tickets"
- [ ] Verify expense is created successfully

---

## 📋 Deferred Tests (Master Test File)

### 4. End-to-End Tests
- [ ] Complete journey workflow (start → work → end)
- [ ] Complete expense workflow (create → submit → approve)
- [ ] Complete report workflow (generate → download → verify)
- [ ] Settings change → journey creation → report generation (verify new rate is used)

### 5. Cross-Platform Tests
- [ ] Test on Web Admin (Chrome, Firefox, Edge)
- [ ] Test on Mobile App (Android physical device)
- [ ] Test on Mobile App (Android emulator)
- [ ] Test on Desktop App (Windows)

### 6. Performance Tests
- [ ] Generate report with 1000+ expenses
- [ ] Create 100 journeys in quick succession
- [ ] Update settings 50 times rapidly
- [ ] Test API rate limiting

### 7. Security Tests
- [ ] Test RBAC - user cannot access settings
- [ ] Test RBAC - admin can access settings
- [ ] Test RBAC - super admin can access settings
- [ ] Test JWT expiration
- [ ] Test invalid tokens
- [ ] Test SQL injection attempts
- [ ] Test XSS attempts

### 8. Backward Compatibility Tests
- [ ] Old journeys (without new fields) display correctly
- [ ] Old expenses (with old types) display correctly
- [ ] Old reports can still be generated
- [ ] Migration from v1.0.0 to v2.0.0 works seamlessly

---

## 🐛 Bug Tracking

| Test Case | Status | Issue | Priority | Notes |
|-----------|--------|-------|----------|-------|
| | | | | |

---

## ✅ Test Results Summary

**Date Tested:** ___________  
**Tested By:** ___________  
**Environment:** ___________

**Critical Tests Passed:** __ / __  
**Deferred Tests Passed:** __ / __  
**Total Tests Passed:** __ / __

**Bugs Found:** __  
**Bugs Fixed:** __  
**Bugs Remaining:** __

---

## 📝 Notes

- All critical tests should be executed before deployment
- Deferred tests can be executed as part of regular QA cycle
- Any failing test should be documented in Bug Tracking section
- All bugs should be fixed before production deployment

---

**Next Steps:**
1. Execute all critical tests
2. Document results
3. Fix any bugs found
4. Re-test failed cases
5. Proceed to deployment when all critical tests pass

