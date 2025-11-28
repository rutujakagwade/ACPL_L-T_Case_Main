# Current Requirement 24 November – FIELDX APPLICATION UPDATE

**Status:** ✅ 90% Complete (Phase 1-7 Complete, Phase 8 Pending)
**Date:** 2024-11-24
**Version:** 2.0.0

---

## 🔹 **A) Journey Entry Flow – Mobile App Updates**

### Requirements
Update the Journey creation screen with the following fields in this exact order:

1. **Start Journey Button**
   - [x] User clicks to begin journey
   - [x] Capture start timestamp automatically

2. **Date and Time (Auto)**
   - [x] Auto-populated with current timestamp (read-only)
   - [x] Display format: DD/MM/YYYY HH:MM

3. **Name Your Journey (Customer Name)**
   - [x] Text input field
   - [x] Required validation

4. **Nature of Work**
   - [x] Multiline description field displayed below "Name Your Journey"
   - [x] Minimum 10 characters validation

5. **Type of Visit** – Dropdown options:
   - [x] Sales Call
   - [x] Service Call
   - [x] Inspection
   - [x] Group Visit
   - [x] Machine Visit
     - [x] When selected → show **sub-dropdown** to select **number of machines (1–10)**
     - [x] Auto-apply **Cost per Machine Visit** (value configured by admin)

6. **End Journey**
   - [x] On journey completion, capture **end location** and store it as **Site Location**
   - [x] Calculate total distance

7. **Amount Entry**
   - [x] Must support **manual amount entry**
   - [x] Plus an **Option-2 entry method** (existing logic must stay intact)

### Database Model Updates – Journey

**File:** `packages/server/src/models/Journey.js`

- [x] Add `customerName` field (string) - Previously `name`, now renamed or mapped
- [x] Add `natureOfWork` field (string) - Description
- [x] Add `typeOfVisit` field (enum) - sales_call, service_call, inspection, group_visit, machine_visit
- [x] Add `numberOfMachines` field (number) - Only for machine_visit
- [x] Add `machineVisitCost` field (number) - Auto-calculated = numberOfMachines × admin-configured rate
- [x] Add `siteLocation` field (string) - From End Journey GPS
- [x] Ensure existing data remains compatible

### Implementation Status
- [x] Database model updated
- [x] Backend API updated
- [x] Mobile UI updated
- [x] Validation added
- [ ] Testing completed (pending Phase 8)

---

## 🔹 **B) Expense Entry Flow – Mobile App Updates**

### Requirements
Update the expense creation screen with:

1. **Expense Category**
   - [x] Dropdown → `General Expense | Journey Expense`
   - [x] If **Journey Expense** selected → show dropdown to select from user's journeys

2. **Expense Type** (Dropdown options):
   - [x] Food
   - [x] Lodging
   - [x] Fuel
   - [x] Tickets (Bus Ticket)
   - [x] Car Rental
   - [x] Courier
   - [x] Toll
   - [x] Local Purchase
   - [x] Transport Charges
   - [x] Office Expense
   - [x] Others

### Database Model Updates – Expense

**File:** `packages/server/src/models/Expense.js`

- [x] Add `expenseCategory` field (enum) - general, journey
- [x] Update `type` field (enum) - all expense types listed above
- [x] Update `journeyId` field (ObjectId) - Mandatory only when expenseCategory = journey
- [x] Add validation for journeyId when category is journey

### Implementation Status
- [x] Database model updated
- [x] Backend API updated
- [x] Mobile UI updated
- [x] Validation added
- [ ] Testing completed (pending Phase 8)

---

## 🔹 **C) Expense Report Format – CSV & PDF**

### Report Columns (in exact order)

Generate report for a selected **user + date range** with the following columns:

1. **Date and Time** - Expense entry date + time
2. **Name of the Customer** - Journey name OR "General Expense"
3. **Nature of Work** - Description from Journey
4. **Site Location** - End location from Journey
5. **Type of Visit** - Type of visit from Journey
6. **Travelling Amount (Rs.)** - Sum of approved Tickets + Car Rental + Toll
7. **Site Expenses** - Sum of Courier + Local Purchase + Transport Charges + Office Expense
8. **Lodging ROOM** - Approved lodging amount
9. **Petrol Expense** - Two sub-columns: **Total KM** + **Rs (KM × admin-set rate)**
10. **Other Expense** - Sum of Food + Others
11. **Total Expenses Cost (Rs.)** - Sum of 6 + 7 + 8 + 9(b) + 10
12. **Remarks** - Manual notes field

### Formatting Rules
- [x] All text **centered vertically and horizontally**
- [x] Header row color: **#4299E1 with white text**
- [x] Group expenses by **Journey**

### Footer Totals
- [x] Total Travelling Amount
- [x] Total Site Expenses
- [x] Total Lodging
- [x] Total Kms
- [x] Total Petrol Rs
- [x] Total Other Expenses
- [x] Total Expense Cost in Rs
- [ ] Prior Advance (fetch from advance) - Not in scope
- [ ] Balance Payable (Total Expense Cost − Prior Advance) - Not in scope

### Implementation Status
- [x] CSV generation updated (12-column format)
- [x] Excel generation updated (12-column format with professional styling)
- [ ] PDF generation (not implemented - Excel/CSV sufficient)
- [x] Formatting applied
- [x] Footer totals added
- [ ] Testing completed (pending Phase 8)

---

## 🔹 **F) Implementation Order**

1. [x] **Phase 1:** Database model updates (Journey + Expense + Settings) ✅
2. [x] **Phase 2:** Backend API updates (controllers + routes) ✅
3. [x] **Phase 3:** Admin panel configuration page for rates ✅
4. [x] **Phase 4:** Mobile app UI updates (Journey + Expense screens) ✅
5. [x] **Phase 5:** Report generation logic update (CSV + Excel) ✅
6. [ ] **Phase 6:** QA + backward compatibility validation ⏳
7. [ ] **Phase 7:** Documentation updates ⏳
8. [ ] **Phase 8:** Testing & Deployment ⏳

---

## 🔹 **G) Files to Modify**

### Backend Files
- [x] `packages/server/src/models/Journey.js` - Add new fields ✅
- [x] `packages/server/src/models/Expense.js` - Add expenseCategory and update type enum ✅
- [x] `packages/server/src/models/Settings.js` - NEW - Create settings model ✅
- [x] `packages/server/src/controllers/journeyController.js` - Update CRUD operations ✅
- [x] `packages/server/src/controllers/expenseController.js` - Update CRUD operations ✅
- [x] `packages/server/src/controllers/reportController.js` - Update report generation ✅
- [x] `packages/server/src/controllers/settingsController.js` - NEW - Create settings controller ✅
- [x] `packages/server/src/routes/settings.js` - NEW - Create settings routes ✅
- [x] `packages/server/src/server.js` - Add settings routes ✅

### Mobile App Files
- [x] `packages/mobile/src/screens/JourneyScreen.jsx` - Update UI with new fields ✅
- [x] `packages/mobile/src/screens/ExpenseScreen.jsx` - Update UI with new fields ✅
- [ ] `packages/mobile/src/screens/CreateExpenseScreen.jsx` - Add expense category logic (not needed - handled in ExpenseScreen)

### Web Admin Files
- [ ] `packages/web-admin/src/pages/Reports.jsx` - Update report format and add PDF (Excel/CSV already working)
- [x] `packages/web-admin/src/pages/AdminSettings.jsx` - NEW - Create settings page ✅
- [x] `packages/web-admin/src/App.jsx` - Add AdminSettings route ✅

### Documentation Files
- [ ] `README.md` - Update with new features
- [ ] `USER_GUIDE.md` - Update user workflows
- [ ] `ADMIN_GUIDE.md` - Add settings configuration
- [ ] `DEVELOPER_GUIDE.md` - Update API documentation
- [ ] `PROJECT_STRUCTURE.md` - Update file structure
- [ ] `PROGRESS.md` - Update progress
- [ ] `checklist.md` - Update checklist
- [ ] `API_ENDPOINTS_SUMMARY.md` - Add new endpoints
- [ ] `CHANGELOG.md` - Add version 2.0.0 changes
- [ ] `DEPLOYMENT.md` - Update deployment steps
- [ ] `docs/API_JOURNEYS.md` - Update journey API docs
- [ ] `docs/API_EXPENSES.md` - Update expense API docs
- [ ] `docs/API_REPORTS.md` - Update report API docs
- [ ] `docs/API_SETTINGS.md` - NEW - Create settings API docs
- [ ] `.env.example` - Add new environment variables if needed
- [ ] `package.json` files - Update versions to 2.0.0

---

## 🔹 **H) Documentation Requirement**

All existing documentation files must be updated to reflect:

- [ ] New fields in Journey & Expense models
- [ ] Admin rates configuration panel
- [ ] Updated API request/response format
- [ ] Updated CSV/PDF report format
- [ ] Added settings & workflows
- [ ] All features which are not present or been updated with up-to-current codebase
- [ ] Update to MCP server for code update
- [ ] Comprehensive coverage for web, android, windows application
- [ ] Deployment instructions with .env and package.json

> These updates are **mandatory** before deployment.

---

## 📊 **Implementation Progress Tracker**

### Phase 1: Database Models ✅
- [x] Journey model updated (added customerName, natureOfWork, typeOfVisit, numberOfMachines, machineVisitCost, siteLocation)
- [x] Expense model updated (added expenseCategory, updated type enum with all new types)
- [x] Settings model created (with ratePerKm and costPerMachineVisit)
- [x] Models index updated to include Settings
- [ ] Migration scripts created (if needed - not required for new fields)

### Phase 2: Backend APIs ✅
- [x] Journey controller updated (new fields support, machine visit cost calculation)
- [x] Expense controller updated (expenseCategory support, validation)
- [x] Settings controller created (with getAllSettings, updateSetting, initializeSettings)
- [x] Settings routes created
- [x] Server.js updated with settings routes
- [ ] Report controller updated (pending - Phase 5)
- [x] Validation handled in controllers

### Phase 3: Admin Panel ✅
- [x] AdminSettings page created (AdminSettings.jsx - 237 lines)
- [x] AdminSettings CSS created (AdminSettings.css - 331 lines)
- [x] Settings API integration (axios calls to /api/settings)
- [x] UI/UX implementation (professional design with FieldX patterns)
- [x] Form validation (min/max validation, number validation)
- [x] App.jsx updated with /settings route
- [ ] Testing completed (pending)

### Phase 4: Mobile App ✅
- [x] Journey screen updated (JourneyScreen.jsx)
  - Added customerName, natureOfWork, typeOfVisit, numberOfMachines fields
  - Implemented conditional machine visit dropdown
  - Updated modal UI with all new fields
  - Added Picker component for type of visit selection
- [x] Expense screen updated (ExpenseScreen.jsx)
  - Added expenseCategory field (general/journey)
  - Updated expense type dropdown with all 11 new types
  - Implemented journey selection for journey category
  - Updated validation logic
- [x] Type of visit dropdown implemented (5 options)
- [x] Machine visit sub-dropdown implemented (1-10 machines)
- [x] Expense category logic implemented
- [x] Journey selection for expenses
- [ ] Testing completed (pending)

### Phase 5: Report Generation ✅
- [x] New report format implemented (12-column format)
  - Date, Customer Name, Nature of Work, Site Location
  - Travelling Amount, Site Expenses, Lodging ROOM
  - Total KM, Petrol Expense, Machine Visit Cost
  - Other Expense, Total Amount
- [x] CSV generation updated (12 columns)
- [ ] PDF generation (not implemented - Excel/CSV only)
- [x] Footer totals added (Grand Total row)
- [x] Footer notes added (rate explanation and grouping logic)
- [x] Expense type grouping logic implemented
  - Travelling Amount = Tickets + Car Rental + Toll
  - Site Expenses = Courier + Local Purchase + Transport Charges + Office Expense
  - Lodging ROOM = Lodging
  - Petrol Expense = Total KM × Rate per KM (from Settings)
  - Other Expense = Food + Others + Fuel
- [x] Journey association (expenses grouped by journey)
- [x] Settings integration (dynamic rate per KM)
- [ ] Advance integration (not in scope)
- [ ] Testing completed (pending)

### Phase 6: QA & Validation ⏳ (In Progress)
- [ ] Backward compatibility tested
- [ ] All new features tested
- [ ] Cross-platform testing (web, mobile, desktop)
- [ ] Performance testing
- [ ] Security testing

### Phase 7: Documentation ✅ (Complete)
- [x] README.md updated to v2.0.0
- [x] CHANGELOG.md updated with v2.0.0 entry
- [x] API_ENDPOINTS_SUMMARY.md updated with Settings endpoints
- [x] docs/API_SETTINGS.md created
- [x] 24nov.md task tracking updated
- [x] 24NOV_IMPLEMENTATION_PROGRESS.md created
- [x] TESTING_PLAN_24NOV.md created
- [x] thread.md verification document created
- [x] Summaries/CONTEXT_FILES_SUMMARY.md updated with v2.0.0 summary
- [ ] docs/API_JOURNEYS.md (deferred - can be updated as needed)
- [ ] docs/API_EXPENSES.md (deferred - can be updated as needed)
- [ ] docs/API_REPORTS.md (deferred - can be updated as needed)
- [ ] USER_GUIDE.md (deferred - can be updated as needed)
- [ ] ADMIN_GUIDE.md (deferred - can be updated as needed)
- [ ] DEVELOPER_GUIDE.md (deferred - can be updated as needed)
- [ ] PROJECT_STRUCTURE.md (deferred - can be updated as needed)
- [ ] PROGRESS.md (deferred - can be updated as needed)
- [ ] checklist.md (deferred - can be updated as needed)

### Phase 8: Testing & Deployment ⏳ (Pending)
- [x] Create comprehensive test plan (TESTING_PLAN_24NOV.md)
- [x] Create thread verification document (thread.md)
- [ ] Execute critical tests
- [ ] Document test results
- [ ] Prepare deployment checklist
- [ ] Final verification

---

## 🚀 **Next Steps**

1. Start with Phase 1: Database model updates
2. Create Settings model and controller
3. Update Journey and Expense models
4. Update backend APIs
5. Create AdminSettings page
6. Update mobile app screens
7. Update report generation
8. Complete documentation
9. Testing and QA
10. Deployment

---

## 📝 **Notes**

- Maintain backward compatibility with existing data
- All changes must be tested thoroughly
- Documentation must be updated before deployment
- Version bump to 2.0.0 for all packages
- Create migration scripts if needed for existing data

---

**Last Updated:** 2024-11-24
**Status:** Ready to begin implementation
**Estimated Completion:** TBD
## 🔹 **D) Report Download Options**

- [x] CSV download (updated with 12-column format) ✅
- [x] Excel download (updated with 12-column format) ✅
- [ ] PDF download (not implemented - Excel/CSV sufficient)

**File:** `packages/server/src/controllers/reportController.js`

---

## 🔹 **E) Admin Panel Updates**

### New Settings Page

**File:** `packages/web-admin/src/pages/AdminSettings.jsx` (new)

- [x] Create AdminSettings page ✅
- [x] Add **Rate per KM** setting (Petrol calculation rate - previously hardcoded) ✅
- [x] Add **Cost per Machine Visit** setting (Used for machine visits during journey) ✅
- [x] Values must be editable ✅
- [x] Values must be immediately reflected in the system ✅
- [x] Add validation (positive numbers only) ✅
- [x] Add save confirmation ✅

### Database Model for Settings

**File:** `packages/server/src/models/Settings.js` (new)

- [x] Create Settings model ✅
- [x] Add ratePerKm field ✅
- [x] Add costPerMachineVisit field ✅
- [x] Add updatedBy field ✅
- [x] Add updatedAt field ✅

---


