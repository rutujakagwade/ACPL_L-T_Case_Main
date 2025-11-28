# Expense Report Generation - Testing Checklist

**Feature:** Expense Report Generation  
**Version:** 1.0.0  
**Date:** 2024-11-24  
**Status:** Ready for Testing

---

## 📋 Testing Overview

This document provides a comprehensive testing checklist for the Expense Report Generation feature. All tests should be performed before marking the feature as production-ready.

---

## ✅ Pre-Testing Setup

### Backend Setup
- [ ] Server is running (`npm run dev` in packages/server)
- [ ] MongoDB is connected and has test data
- [ ] Environment variables are configured
- [ ] Dependencies installed (exceljs, fast-csv, express-rate-limit)

### Frontend Setup
- [ ] Web Admin is running (`npm run dev` in packages/web-admin)
- [ ] Dependencies installed (react-datepicker)
- [ ] API URL is configured correctly in .env

### Test Data Requirements
- [ ] At least 3 users with different roles (Super Admin, Admin, User)
- [ ] At least 10 expenses with various statuses (Approved, Pending, Rejected)
- [ ] Expenses with and without journey associations
- [ ] Expenses spanning multiple months
- [ ] Multiple employees assigned to different admins

---

## 🔐 Authentication & Authorization Tests

### Test 1: Access Control
- [ ] **Test 1.1:** User role cannot access /reports page (should redirect or show error)
- [ ] **Test 1.2:** Admin role can access /reports page
- [ ] **Test 1.3:** Super Admin role can access /reports page
- [ ] **Test 1.4:** Unauthenticated user is redirected to login

### Test 2: RBAC Filtering
- [ ] **Test 2.1:** Admin can only see their assigned employees in dropdown
- [ ] **Test 2.2:** Super Admin can see all employees in dropdown
- [ ] **Test 2.3:** Admin cannot generate report for unassigned employee (API should reject)
- [ ] **Test 2.4:** Super Admin can generate report for any employee

---

## 📊 Excel Report Generation Tests

### Test 3: Basic Excel Generation
- [ ] **Test 3.1:** Generate Excel report for all employees (last 30 days)
- [ ] **Test 3.2:** File downloads successfully
- [ ] **Test 3.3:** File has .xlsx extension
- [ ] **Test 3.4:** File opens in Excel/LibreOffice without errors
- [ ] **Test 3.5:** File contains 3 sheets (Summary, Expense Details, Employee-wise Summary)

### Test 4: Excel Sheet 1 - Summary
- [ ] **Test 4.1:** Report title is correct
- [ ] **Test 4.2:** Date range is displayed correctly (DD/MM/YYYY format)
- [ ] **Test 4.3:** Employee name is shown (if single employee selected)
- [ ] **Test 4.4:** Total Expenses Count is accurate
- [ ] **Test 4.5:** Total Approved Expenses count is accurate
- [ ] **Test 4.6:** Total Pending Expenses count is accurate
- [ ] **Test 4.7:** Total Rejected Expenses count is accurate
- [ ] **Test 4.8:** Grand Total KM is calculated correctly
- [ ] **Test 4.9:** Grand Total KM Cost is calculated correctly (Total KM × ₹8)
- [ ] **Test 4.10:** Grand Total Expense Amount is accurate
- [ ] **Test 4.11:** Grand Total Amount is accurate (KM Cost + Expense Amount)

### Test 5: Excel Sheet 2 - Expense Details
- [ ] **Test 5.1:** Header row has blue background (#4299E1)
- [ ] **Test 5.2:** Header row is frozen (scrolls with data)
- [ ] **Test 5.3:** All 12 columns are present
- [ ] **Test 5.4:** Date of Expense is formatted as DD/MM/YYYY
- [ ] **Test 5.5:** Customer Name shows journey name or "N/A"
- [ ] **Test 5.6:** Nature of Work shows correct expense type
- [ ] **Test 5.7:** Site Location shows journey end location or "N/A"
- [ ] **Test 5.8:** Expense Type is correct
- [ ] **Test 5.9:** Total KM is displayed with 2 decimal places
- [ ] **Test 5.10:** KM Cost is calculated correctly (Total KM × ₹8)
- [ ] **Test 5.11:** KM Cost is formatted as currency (₹ symbol)
- [ ] **Test 5.12:** Expense Amount is formatted as currency
- [ ] **Test 5.13:** Total Amount is calculated correctly (KM Cost + Expense Amount)
- [ ] **Test 5.14:** Status shows correct value (Pending/Approved/Rejected)
- [ ] **Test 5.15:** Approved By shows admin name or "N/A"
- [ ] **Test 5.16:** Approved Date is formatted as DD/MM/YYYY or "N/A"
- [ ] **Test 5.17:** All cells have borders
- [ ] **Test 5.18:** Column widths are auto-fit
- [ ] **Test 5.19:** Subtotals are shown for each employee (if multiple employees)
- [ ] **Test 5.20:** Grand total row is at the bottom
- [ ] **Test 5.21:** Grand total row has bold formatting

### Test 6: Excel Sheet 3 - Employee-wise Summary
- [ ] **Test 6.1:** Sheet is present when multiple employees are in report
- [ ] **Test 6.2:** Sheet is NOT present when single employee is selected
- [ ] **Test 6.3:** Employee names are listed correctly
- [ ] **Test 6.4:** Total Expenses count is accurate for each employee
- [ ] **Test 6.5:** Total KM is accurate for each employee
- [ ] **Test 6.6:** Total KM Cost is accurate for each employee
- [ ] **Test 6.7:** Total Expense Amount is accurate for each employee
- [ ] **Test 6.8:** Total Amount is accurate for each employee
- [ ] **Test 6.9:** Currency values are formatted with ₹ symbol

---

## 📄 CSV Report Generation Tests

### Test 7: Basic CSV Generation
- [ ] **Test 7.1:** Generate CSV report for all employees (last 30 days)
- [ ] **Test 7.2:** File downloads successfully
- [ ] **Test 7.3:** File has .csv extension
- [ ] **Test 7.4:** File opens in Excel/text editor without errors
- [ ] **Test 7.5:** File contains header row
- [ ] **Test 7.6:** File contains all expense data

### Test 8: CSV Data Validation
- [ ] **Test 8.1:** All 12 columns are present
- [ ] **Test 8.2:** Header row matches Excel column names
- [ ] **Test 8.3:** Date of Expense is formatted as DD/MM/YYYY
- [ ] **Test 8.4:** Customer Name shows journey name or "N/A"
- [ ] **Test 8.5:** Total KM has 2 decimal places
- [ ] **Test 8.6:** KM Cost is calculated correctly
- [ ] **Test 8.7:** Currency values have 2 decimal places
- [ ] **Test 8.8:** Total Amount is calculated correctly
- [ ] **Test 8.9:** Status values are correct
- [ ] **Test 8.10:** Approved By shows admin name or "N/A"
- [ ] **Test 8.11:** Approved Date is formatted correctly or "N/A"
- [ ] **Test 8.12:** No extra commas or formatting issues

---

## 🔍 Filter Tests

### Test 9: Date Range Filter
- [ ] **Test 9.1:** Generate report for last 7 days
- [ ] **Test 9.2:** Generate report for last 30 days
- [ ] **Test 9.3:** Generate report for last 90 days
- [ ] **Test 9.4:** Generate report for custom date range
- [ ] **Test 9.5:** Generate report for single day
- [ ] **Test 9.6:** Error shown when start date > end date
- [ ] **Test 9.7:** Error shown when start date or end date is missing
- [ ] **Test 9.8:** Only expenses within date range are included

### Test 10: Employee Filter
- [ ] **Test 10.1:** Generate report for "All Employees"
- [ ] **Test 10.2:** Generate report for single employee
- [ ] **Test 10.3:** Only selected employee's expenses are included
- [ ] **Test 10.4:** Employee name is shown in Summary sheet (single employee)
- [ ] **Test 10.5:** Sheet 3 is not present (single employee)

### Test 11: Status Filter
- [ ] **Test 11.1:** Generate report with "All" status
- [ ] **Test 11.2:** Generate report with "Approved" status only
- [ ] **Test 11.3:** Generate report with "Pending" status only
- [ ] **Test 11.4:** Generate report with "Rejected" status only
- [ ] **Test 11.5:** Only expenses with selected status are included
- [ ] **Test 11.6:** Summary statistics match filtered status

### Test 12: Format Filter
- [ ] **Test 12.1:** Excel format generates .xlsx file
- [ ] **Test 12.2:** CSV format generates .csv file
- [ ] **Test 12.3:** Format selector defaults to Excel
- [ ] **Test 12.4:** Switching format updates file extension in download

---

## 🚨 Error Handling Tests

### Test 13: Validation Errors
- [ ] **Test 13.1:** Error shown when start date is missing
- [ ] **Test 13.2:** Error shown when end date is missing
- [ ] **Test 13.3:** Error shown when format is not selected
- [ ] **Test 13.4:** Error shown when start date > end date
- [ ] **Test 13.5:** Error message is clear and user-friendly

### Test 14: No Data Scenarios
- [ ] **Test 14.1:** Error shown when no expenses found for date range
- [ ] **Test 14.2:** Error message: "No expenses found for the selected criteria"
- [ ] **Test 14.3:** Error shown when employee has no expenses
- [ ] **Test 14.4:** Error shown when status filter returns no results

### Test 15: Rate Limiting
- [ ] **Test 15.1:** Generate 10 reports successfully
- [ ] **Test 15.2:** 11th request within 1 hour returns 429 error
- [ ] **Test 15.3:** Error message: "Too many report requests. Please try again later."
- [ ] **Test 15.4:** Rate limit resets after 1 hour
- [ ] **Test 15.5:** Rate limit is per user (different users have separate limits)

### Test 16: Network & Server Errors
- [ ] **Test 16.1:** Error shown when server is down
- [ ] **Test 16.2:** Error shown when network is disconnected
- [ ] **Test 16.3:** Loading state is shown during report generation
- [ ] **Test 16.4:** Loading state is cleared after error
- [ ] **Test 16.5:** User can retry after error

---

## 🧮 Calculation Tests

### Test 17: Distance Cost Calculation
- [ ] **Test 17.1:** KM Cost = Total KM × ₹8 (verify with calculator)
- [ ] **Test 17.2:** KM Cost is ₹0 when Total KM is 0
- [ ] **Test 17.3:** KM Cost is calculated for journey expenses
- [ ] **Test 17.4:** KM Cost is ₹0 for non-journey expenses (food, accessories, other)
- [ ] **Test 17.5:** KM Cost has 2 decimal places

### Test 18: Total Amount Calculation
- [ ] **Test 18.1:** Total Amount = KM Cost + Expense Amount
- [ ] **Test 18.2:** Total Amount is correct for journey expenses
- [ ] **Test 18.3:** Total Amount is correct for non-journey expenses
- [ ] **Test 18.4:** Total Amount has 2 decimal places

### Test 19: Summary Statistics
- [ ] **Test 19.1:** Total Expenses Count matches number of rows in Sheet 2
- [ ] **Test 19.2:** Total Approved Expenses count is accurate
- [ ] **Test 19.3:** Total Pending Expenses count is accurate
- [ ] **Test 19.4:** Total Rejected Expenses count is accurate
- [ ] **Test 19.5:** Sum of Approved + Pending + Rejected = Total Expenses
- [ ] **Test 19.6:** Grand Total KM = Sum of all Total KM values
- [ ] **Test 19.7:** Grand Total KM Cost = Sum of all KM Cost values
- [ ] **Test 19.8:** Grand Total Expense Amount = Sum of all Expense Amount values
- [ ] **Test 19.9:** Grand Total Amount = Sum of all Total Amount values
- [ ] **Test 19.10:** Grand Total Amount = Grand Total KM Cost + Grand Total Expense Amount

### Test 20: Subtotals (Multiple Employees)
- [ ] **Test 20.1:** Subtotal row appears after each employee's expenses
- [ ] **Test 20.2:** Subtotal KM is correct for each employee
- [ ] **Test 20.3:** Subtotal KM Cost is correct for each employee
- [ ] **Test 20.4:** Subtotal Expense Amount is correct for each employee
- [ ] **Test 20.5:** Subtotal Total Amount is correct for each employee
- [ ] **Test 20.6:** Sum of all subtotals = Grand total

---

## 🎨 UI/UX Tests

### Test 21: Reports Page UI
- [ ] **Test 21.1:** Page title is "Expense Reports"
- [ ] **Test 21.2:** Subtitle is descriptive
- [ ] **Test 21.3:** Filter panel is clearly visible
- [ ] **Test 21.4:** Date pickers are easy to use
- [ ] **Test 21.5:** Employee dropdown is populated correctly
- [ ] **Test 21.6:** Status radio buttons are clearly labeled
- [ ] **Test 21.7:** Format radio buttons are clearly labeled
- [ ] **Test 21.8:** Generate button is prominent and clear
- [ ] **Test 21.9:** Info panel shows report details
- [ ] **Test 21.10:** Instructions panel is helpful

### Test 22: Loading States
- [ ] **Test 22.1:** Loading spinner appears when generating report
- [ ] **Test 22.2:** Generate button is disabled during loading
- [ ] **Test 22.3:** Button text changes to "Generating..."
- [ ] **Test 22.4:** Loading state clears after success
- [ ] **Test 22.5:** Loading state clears after error

### Test 23: Success/Error Messages
- [ ] **Test 23.1:** Success message appears after successful download
- [ ] **Test 23.2:** Success message is green and clear
- [ ] **Test 23.3:** Success message can be dismissed
- [ ] **Test 23.4:** Error message appears on failure
- [ ] **Test 23.5:** Error message is red and clear
- [ ] **Test 23.6:** Error message can be dismissed
- [ ] **Test 23.7:** Messages auto-dismiss after 5 seconds

### Test 24: Responsive Design
- [ ] **Test 24.1:** Page looks good on desktop (1920x1080)
- [ ] **Test 24.2:** Page looks good on laptop (1366x768)
- [ ] **Test 24.3:** Page looks good on tablet (768x1024)
- [ ] **Test 24.4:** Filters stack vertically on mobile
- [ ] **Test 24.5:** Date pickers work on touch devices
- [ ] **Test 24.6:** All buttons are easily clickable on mobile

---

## 🔒 Security Tests

### Test 25: JWT Authentication
- [ ] **Test 25.1:** Request without token returns 401 Unauthorized
- [ ] **Test 25.2:** Request with invalid token returns 401 Unauthorized
- [ ] **Test 25.3:** Request with expired token returns 401 Unauthorized
- [ ] **Test 25.4:** Request with valid token succeeds

### Test 26: RBAC Authorization
- [ ] **Test 26.1:** User role request returns 403 Forbidden
- [ ] **Test 26.2:** Admin role request succeeds
- [ ] **Test 26.3:** Super Admin role request succeeds
- [ ] **Test 26.4:** Admin cannot access unassigned employee data

### Test 27: Input Validation
- [ ] **Test 27.1:** SQL injection attempts are rejected
- [ ] **Test 27.2:** XSS attempts are sanitized
- [ ] **Test 27.3:** Invalid date formats are rejected
- [ ] **Test 27.4:** Invalid employee IDs are rejected
- [ ] **Test 27.5:** Invalid format values are rejected

---

## 📝 Audit Logging Tests

### Test 28: Audit Trail
- [ ] **Test 28.1:** Report generation is logged in Audit model
- [ ] **Test 28.2:** Audit log includes userId
- [ ] **Test 28.3:** Audit log includes action: "REPORT_GENERATED"
- [ ] **Test 28.4:** Audit log includes startDate
- [ ] **Test 28.5:** Audit log includes endDate
- [ ] **Test 28.6:** Audit log includes employeeId (or "all")
- [ ] **Test 28.7:** Audit log includes format
- [ ] **Test 28.8:** Audit log includes status filter
- [ ] **Test 28.9:** Audit log includes recordCount
- [ ] **Test 28.10:** Audit log timestamp is accurate

---

## 🌐 Browser Compatibility Tests

### Test 29: Browser Testing
- [ ] **Test 29.1:** Works in Chrome (latest)
- [ ] **Test 29.2:** Works in Firefox (latest)
- [ ] **Test 29.3:** Works in Edge (latest)
- [ ] **Test 29.4:** Works in Safari (latest)
- [ ] **Test 29.5:** File download works in all browsers

---

## 🔄 Edge Cases & Special Scenarios

### Test 30: Journey Association
- [ ] **Test 30.1:** Journey expense shows customer name
- [ ] **Test 30.2:** Journey expense shows site location
- [ ] **Test 30.3:** Journey expense shows correct KM
- [ ] **Test 30.4:** Non-journey expense shows "N/A" for customer name
- [ ] **Test 30.5:** Non-journey expense shows "N/A" for site location
- [ ] **Test 30.6:** Non-journey expense shows 0 KM
- [ ] **Test 30.7:** Deleted journey shows "N/A" for journey fields

### Test 31: Large Data Sets
- [ ] **Test 31.1:** Report with 100+ expenses generates successfully
- [ ] **Test 31.2:** Report with 500+ expenses generates successfully
- [ ] **Test 31.3:** Report with 1000+ expenses generates successfully
- [ ] **Test 31.4:** Excel file size is reasonable
- [ ] **Test 31.5:** CSV file size is reasonable
- [ ] **Test 31.6:** Generation time is acceptable (< 10 seconds)

### Test 32: Special Characters
- [ ] **Test 32.1:** Employee names with special characters display correctly
- [ ] **Test 32.2:** Customer names with special characters display correctly
- [ ] **Test 32.3:** Site locations with special characters display correctly
- [ ] **Test 32.4:** CSV handles commas in data correctly
- [ ] **Test 32.5:** Excel handles special characters correctly

### Test 33: Date & Time Zones
- [ ] **Test 33.1:** Dates are displayed in correct timezone
- [ ] **Test 33.2:** Date range filter respects timezone
- [ ] **Test 33.3:** Approved dates are formatted correctly
- [ ] **Test 33.4:** Dates at month boundaries are handled correctly

---

## ✅ Final Checklist

### Code Quality
- [ ] All console.log statements removed
- [ ] No commented-out code
- [ ] Code follows project style guide
- [ ] No ESLint warnings or errors
- [ ] No TypeScript errors (if applicable)

### Documentation
- [ ] API documentation is complete (docs/API_REPORTS.md)
- [ ] README.md is updated
- [ ] ADMIN_GUIDE.md is updated
- [ ] Code comments are clear and helpful
- [ ] Testing checklist is complete

### Performance
- [ ] Report generation is fast (< 10 seconds for 1000 records)
- [ ] No memory leaks
- [ ] Rate limiting works correctly
- [ ] Database queries are optimized

### Deployment
- [ ] Feature works in production environment
- [ ] Environment variables are documented
- [ ] Dependencies are listed in package.json
- [ ] Migration scripts are ready (if needed)

---

## 📊 Test Results Summary

**Total Tests:** 300+
**Tests Passed:** ___
**Tests Failed:** ___
**Tests Skipped:** ___
**Pass Rate:** ___%

**Tested By:** _______________
**Date:** _______________
**Environment:** _______________

---

## 🐛 Known Issues

(List any known issues or limitations discovered during testing)

1.
2.
3.

---

## 📝 Notes

(Add any additional notes or observations from testing)

---

**Status:** ⏳ Testing in Progress / ✅ All Tests Passed / ❌ Tests Failed

**Last Updated:** 2024-11-24

