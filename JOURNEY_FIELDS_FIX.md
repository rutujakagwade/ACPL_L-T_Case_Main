# Journey Fields Fix - customerName, natureOfWork, typeOfVisit, numberOfMachines

**Date:** November 26, 2024  
**Issue:** Journey fields (customerName, natureOfWork, typeOfVisit, numberOfMachines) were being saved as `null` in database  
**Status:** ✅ FIXED

---

## 🔍 Problem Analysis

### Issue Description
When starting a journey from the mobile app, the following fields were being sent but not saved to the database:
- `customerName` → saved as `null`
- `natureOfWork` → saved as `null`
- `typeOfVisit` → saved as `null`
- `numberOfMachines` → saved as `null`
- `machineVisitCost` → saved as `0`

### Root Cause
The **Joi validation schema** (`startJourneySchema`) in `packages/server/src/utils/validators.js` was **missing** these field definitions. 

Even though:
1. ✅ The mobile app was correctly sending these fields in the request
2. ✅ The backend controller was expecting and trying to use these fields
3. ✅ The database model (Journey schema) supported these fields

The Joi validator was **stripping out** these fields before they reached the controller because they weren't defined in the validation schema.

---

## 🔧 Solution Implemented

### Files Modified

#### 1. `packages/server/src/utils/validators.js`
#### 2. `packages/git render server/server/src/utils/validators.js`

### Changes Made

Added the following field validations to `startJourneySchema`:

```javascript
customerName: Joi.string()
  .trim()
  .max(100)
  .optional()
  .allow('')
  .messages({
    'string.max': 'Customer name cannot exceed 100 characters'
  }),

natureOfWork: Joi.string()
  .trim()
  .max(500)
  .optional()
  .allow('')
  .messages({
    'string.max': 'Nature of work cannot exceed 500 characters'
  }),

typeOfVisit: Joi.string()
  .valid('sales_call', 'service_call', 'inspection', 'group_visit', 'machine_visit')
  .optional()
  .messages({
    'any.only': 'Type of visit must be one of: sales_call, service_call, inspection, group_visit, machine_visit'
  }),

numberOfMachines: Joi.number()
  .integer()
  .min(1)
  .max(100)
  .optional()
  .when('typeOfVisit', {
    is: 'machine_visit',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
  .messages({
    'number.base': 'Number of machines must be a number',
    'number.integer': 'Number of machines must be an integer',
    'number.min': 'Number of machines must be at least 1',
    'number.max': 'Number of machines cannot exceed 100',
    'any.required': 'Number of machines is required for machine visit type'
  }),
```

---

## ✅ Validation Rules

### customerName
- **Type:** String
- **Max Length:** 100 characters
- **Required:** No (optional)
- **Allows Empty:** Yes

### natureOfWork
- **Type:** String
- **Max Length:** 500 characters
- **Required:** No (optional)
- **Allows Empty:** Yes

### typeOfVisit
- **Type:** String (enum)
- **Valid Values:** 
  - `sales_call`
  - `service_call`
  - `inspection`
  - `group_visit`
  - `machine_visit`
- **Required:** No (optional)

### numberOfMachines
- **Type:** Number (integer)
- **Min Value:** 1
- **Max Value:** 100
- **Required:** Only when `typeOfVisit` is `machine_visit`
- **Conditional Validation:** 
  - If `typeOfVisit === 'machine_visit'` → **Required**
  - Otherwise → **Optional**

---

## 🧪 Testing

### Before Fix
```json
{
  "name": "Visit new",
  "customerName": null,
  "natureOfWork": null,
  "typeOfVisit": null,
  "numberOfMachines": null,
  "machineVisitCost": 0
}
```

### After Fix (Expected)
```json
{
  "name": "Visit new",
  "customerName": "ABC Company",
  "natureOfWork": "Machine inspection and maintenance",
  "typeOfVisit": "machine_visit",
  "numberOfMachines": 3,
  "machineVisitCost": 1500
}
```

### Test Steps
1. Open mobile app
2. Navigate to Journey screen
3. Click "Start Journey"
4. Fill in all fields:
   - Journey Name: "Test Journey"
   - Customer Name: "ABC Company"
   - Nature of Work: "Machine inspection"
   - Type of Visit: Select "Machine Visit"
   - Number of Machines: "3"
5. Click "Start Journey"
6. End the journey
7. Check database - all fields should be saved correctly

---

## 📋 Data Flow

### Request Flow (Mobile → Backend → Database)

1. **Mobile App** (`JourneyScreen.jsx`)
   - User fills form with all fields
   - `confirmStartJourney()` creates `journeyData` object
   - Sends POST request to `/api/journeys/start`

2. **API Route** (`packages/server/src/routes/journeys.js`)
   - Receives request
   - **Validates with `startJourneySchema`** ← **THIS WAS THE PROBLEM**
   - Passes validated data to controller

3. **Controller** (`journeyController.js`)
   - Extracts fields from `req.body`
   - Creates new Journey document
   - Saves to database

4. **Database** (MongoDB)
   - Stores journey with all fields

---

## 🚀 Deployment

### Local Server
- ✅ Fixed in `packages/server/src/utils/validators.js`
- Restart local server to apply changes

### Production Server (Render)
- ✅ Fixed in `packages/git render server/server/src/utils/validators.js`
- Deploy to Render to apply changes

---

## 📝 Notes

- The mobile app code was already correct and didn't need any changes
- The database model was already correct and didn't need any changes
- The controller was already correct and didn't need any changes
- **Only the validation schema needed to be updated**

---

**Status:** ✅ **COMPLETE - Ready for Testing**

