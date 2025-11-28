# FieldX - User Guide

**Version:** 1.0.0  
**Last Updated:** 2025-11-16  
**For:** Field Agents and Administrators

---

## 📋 Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [For Field Agents (Mobile App)](#for-field-agents-mobile-app)
4. [For Administrators (Web/Desktop)](#for-administrators-webdesktop)
5. [Common Workflows](#common-workflows)
6. [FAQ](#faq)
7. [Troubleshooting](#troubleshooting)
8. [Support](#support)

---

## 🎯 Introduction

### What is FieldX?

**FieldX** is a comprehensive expense and travel tracking system designed for organizations with field staff. It helps field agents track their journeys, submit expenses, and manage advance payments, while providing administrators with powerful tools to review and approve expenses.

### Who Uses FieldX?

**Field Agents (Users):**
- Track journeys with GPS
- Submit expenses with receipts
- Request advance payments
- View expense history

**Administrators (Admins):**
- Review and approve expenses
- Manage employee accounts
- View reports and analytics
- Process advance payments

**Super Administrators:**
- All admin functions
- System configuration
- User management

---

## 🚀 Getting Started

### For Field Agents

**You will need:**
1. Android smartphone
2. FieldX mobile app (APK provided by your organization)
3. Login credentials (email and password)
4. GPS enabled on your phone
5. Internet connection (WiFi or mobile data)

**First-Time Setup:**
1. Install FieldX app on your Android phone
2. Open the app
3. Log in with your credentials
4. Grant GPS permission when prompted
5. Grant camera permission when prompted

---

### For Administrators

**You will need:**
1. Computer with internet browser OR Windows desktop app
2. Login credentials (email and password)
3. Internet connection

**Access Options:**
- **Web Browser:** Visit https://yourdomain.com
- **Desktop App:** Install FieldX Admin on Windows

---

## 📱 For Field Agents (Mobile App)

### Logging In

1. Open FieldX app
2. Enter your email address
3. Enter your password
4. Tap "Login"

**Forgot Password?**
Contact your administrator to reset your password.

---

### Tracking a Journey

**What is a Journey?**
A journey is a trip you make for work. FieldX tracks your start and end locations using GPS and calculates the distance traveled.

**How to Track a Journey:**

1. **Start Journey:**
   - Open the app
   - Tap "Journey" tab
   - Tap "Start Journey" button
   - Your start location is captured automatically
   - Start time is recorded

2. **During Journey:**
   - Keep your phone with you
   - GPS will track your location
   - You can close the app (journey continues in background)

3. **End Journey:**
   - When you reach your destination, open the app
   - Tap "Journey" tab
   - Tap "End Journey" button
   - Your end location is captured
   - Distance is calculated automatically

4. **Manual Distance (Optional):**
   - If you want to enter distance manually, enter it in the "Manual Distance" field
   - This is useful if GPS is not accurate

**Journey Details Captured:**
- Start location (GPS coordinates)
- End location (GPS coordinates)
- Start time
- End time
- System distance (calculated by GPS)
- Manual distance (if you entered it)
- Duration

---

### Submitting an Expense

**What is an Expense?**
An expense is money you spent for work. You can submit expenses for food, accessories, or other work-related costs.

**How to Submit an Expense:**

1. **Open Expense Form:**
   - Tap "Expense" tab
   - Fill in the expense details

2. **Select Category:**
   - Choose from: Food, Accessories, or Other

3. **Enter Description:**
   - Describe what you bought (e.g., "Lunch with client")

4. **Enter Amount:**
   - Enter the amount you spent (in rupees)

5. **Link to Journey (Optional):**
   - If this expense is related to a journey, select the journey
   - This helps calculate travel costs

6. **Add Receipt/Photo:**
   - Tap "Add File"
   - Choose option:
     - **Take Photo:** Use camera to take photo of receipt
     - **Choose from Gallery:** Select existing photo
     - **Choose Document:** Select PDF or document file
   - You can add multiple files

7. **Submit:**
   - Tap "Submit" button
   - Expense is sent for approval

**Offline Mode:**
- If you don't have internet, the expense is saved locally
- It will automatically sync when you're back online
- You'll see "Saved offline" message

---

### Adding Files/Receipts

**Supported File Types:**
- Images: JPEG, PNG
- Documents: PDF, DOC, DOCX

**File Size Limit:** 10MB per file

**How to Add Files:**

1. **Take Photo:**
   - Tap "Add File" → "Take Photo"
   - Camera opens
   - Take photo of receipt
   - Photo is automatically compressed

2. **Choose from Gallery:**
   - Tap "Add File" → "Choose from Gallery"
   - Select photo from your phone
   - Photo is automatically compressed

3. **Choose Document:**
   - Tap "Add File" → "Choose Document"
   - Select PDF or document file
   - File is uploaded as-is

**Tips:**
- Take clear photos of receipts
- Ensure all text is readable
- Good lighting helps
- You can add multiple files per expense

---

### Requesting Advance Payment

**What is an Advance?**
An advance is money you request before a trip or expense. It's deducted from your balance when expenses are approved.

**How to Request Advance:**

1. Open "Advance" tab
2. Enter amount needed
3. Enter reason/description
4. Tap "Request Advance"
5. Wait for admin approval

**Checking Your Balance:**
- Your current balance is shown on the home screen
- Balance increases when advance is approved
- Balance decreases when expenses are approved

---

### Viewing Expense History

1. Tap "History" tab
2. See all your expenses:
   - **Pending:** Waiting for approval
   - **Approved:** Approved by admin
   - **Rejected:** Rejected by admin (with reason)

3. Tap on any expense to see details

---

### GPS Permissions

**Why GPS is Needed:**
FieldX uses GPS to track your journey locations and calculate distances accurately.

**Granting GPS Permission:**
1. When prompted, tap "Allow"
2. Choose "Allow all the time" or "Allow while using the app"

**If GPS is Disabled:**
- You'll see "GPS is disabled" message
- Go to phone Settings → Location
- Turn on Location services
- Return to FieldX app

---

## 💼 For Administrators (Web/Desktop)

### Logging In

**Web Browser:**
1. Visit https://yourdomain.com
2. Enter your email
3. Enter your password
4. Click "Login"

**Desktop App:**
1. Open FieldX Admin app
2. Enter your email
3. Enter your password
4. Click "Login"

---

### Reviewing Expenses

**Approvals Dashboard:**

1. After login, you see the Approvals page
2. Expenses are organized by status:
   - **Pending:** Need your review
   - **Approved:** Already approved
   - **Rejected:** Already rejected

3. Each expense shows:
   - Employee name
   - Amount
   - Date
   - Category
   - Variance indicator (Green/Yellow/Red)

**Variance Indicators:**
- **Green (≤10%):** System and manual distances are close
- **Yellow (10-20%):** Moderate difference
- **Red (>20%):** Large difference - needs attention

---

### Approving an Expense

1. **Click on Expense:**
   - Click any expense card to open details

2. **Review Details:**
   - Employee information
   - Expense amount and category
   - Description
   - Attached files (receipts)
   - Journey details (if linked)
   - Distance options:
     - **System Distance:** Calculated by GPS/Google Maps
     - **Manual Distance:** Entered by field agent
     - **Admin Distance:** You can override

3. **View Journey Map:**
   - If expense is linked to journey, map shows route
   - Start and end locations marked

4. **Choose Approval Option:**
   - **Approve with System Distance:** Use GPS-calculated distance
   - **Approve with Manual Distance:** Use agent's entered distance
   - **Approve with Admin Distance:** Enter your own distance

5. **Click "Approve":**
   - Expense is approved
   - Employee balance is updated
   - Employee is notified

---

### Rejecting an Expense

1. Click on expense to open details
2. Review the expense
3. Enter rejection reason (required)
4. Click "Reject"
5. Expense is rejected
6. Employee is notified with reason

---

### Bulk Approve

**For Green Expenses (≤10% variance):**

1. Click "Bulk Approve Green" button
2. All green expenses in Pending tab are approved
3. System distance is used for all
4. Confirmation message shows count

**Why Bulk Approve?**
- Saves time for low-variance expenses
- Green expenses are likely accurate
- You can still review individually if needed

---

### Filtering Expenses

**Filter by Variance:**
1. Click "Green" button → See only green expenses
2. Click "Yellow" button → See only yellow expenses
3. Click "Red" button → See only red expenses
4. Click "All" button → See all expenses

**Filter by Status:**
- Click "Pending" tab → See pending expenses
- Click "Approved" tab → See approved expenses
- Click "Rejected" tab → See rejected expenses

---

### Managing Employees

**View Employees:**
1. Click "Employees" in menu
2. See list of all employees

**Add Employee:**
1. Click "Add Employee"
2. Fill in details:
   - Name
   - Email
   - Phone
   - Department
   - Designation
   - Role (User/Admin)
3. Click "Save"
4. Employee receives login credentials

**Edit Employee:**
1. Click on employee
2. Edit details
3. Click "Update"

**Deactivate Employee:**
1. Click on employee
2. Click "Deactivate"
3. Employee cannot log in (but data is preserved)

---

### Viewing Reports

**Dashboard:**
1. Click "Dashboard" in menu
2. See statistics:
   - Total pending expenses
   - Total approved expenses
   - Total expense amount
   - Employee count
   - Monthly trends
   - Category breakdown

**Export Reports:**
(Feature to be added in future version)

---

### Processing Advance Payments

**View Advance Requests:**
1. Click "Advances" in menu
2. See all advance requests

**Approve Advance:**
1. Click on advance request
2. Review details
3. Click "Approve"
4. Employee balance is increased

**Reject Advance:**
1. Click on advance request
2. Enter rejection reason
3. Click "Reject"

---

## 🔄 Common Workflows

### Workflow 1: Field Agent Daily Routine

1. **Morning:**
   - Open FieldX app
   - Start journey when leaving office

2. **During Day:**
   - End journey when reaching destination
   - Submit expenses (lunch, parking, etc.)
   - Add receipt photos
   - Start new journey when leaving

3. **Evening:**
   - End final journey
   - Review submitted expenses
   - Check balance

---

### Workflow 2: Admin Daily Routine

1. **Morning:**
   - Log in to FieldX
   - Check pending expenses count

2. **Review Expenses:**
   - Bulk approve green expenses
   - Review yellow expenses individually
   - Carefully review red expenses
   - Reject invalid expenses with reasons

3. **Other Tasks:**
   - Process advance requests
   - Check dashboard for trends
   - Manage employee accounts

---

### Workflow 3: Month-End Process

**For Admins:**
1. Review all pending expenses
2. Approve/reject all expenses
3. Run month-end reports
4. Process any pending advances
5. Close the month
6. Balances carry forward to next month

---

## ❓ FAQ

### For Field Agents

**Q: What if I forget to start journey?**
A: You can still submit expense without journey. Or enter manual distance.

**Q: Can I edit expense after submitting?**
A: No, once submitted you cannot edit. Contact admin if you made a mistake.

**Q: What if GPS is not working?**
A: Use manual distance entry. Make sure GPS is enabled in phone settings.

**Q: Can I submit expense without receipt?**
A: Yes, but it's recommended to always attach receipts for faster approval.

**Q: What if I don't have internet?**
A: Expense is saved offline and will sync automatically when you're online.

**Q: How do I know if expense is approved?**
A: Check "History" tab. Approved expenses show "Approved" status.

---

### For Administrators

**Q: What is variance?**
A: Variance is the difference between system distance and manual distance. Green (≤10%) is good, red (>20%) needs review.

**Q: Should I always use system distance?**
A: Usually yes, but if GPS was inaccurate, you can use manual or admin distance.

**Q: Can I approve expense without receipt?**
A: Yes, but it's recommended to require receipts for all expenses.

**Q: What if I reject expense by mistake?**
A: Contact super admin to reverse the rejection.

**Q: How often should I review expenses?**
A: Daily is recommended to avoid backlog.

---

## 🐛 Troubleshooting

### Mobile App Issues

**App won't open:**
- Restart your phone
- Reinstall the app
- Contact admin

**Can't log in:**
- Check email and password
- Check internet connection
- Contact admin to reset password

**GPS not working:**
- Enable Location in phone settings
- Grant GPS permission to FieldX
- Restart app

**Photos not uploading:**
- Check internet connection
- Check file size (max 10MB)
- Try again later

**Expense not syncing:**
- Check internet connection
- Wait a few minutes
- Restart app

---

### Web/Desktop Issues

**Can't log in:**
- Check email and password
- Check internet connection
- Clear browser cache
- Contact super admin

**Page not loading:**
- Refresh page (F5)
- Clear browser cache
- Try different browser
- Check internet connection

**Expense details not showing:**
- Refresh page
- Check internet connection
- Contact support

---

## 📞 Support

**For Field Agents:**
- Contact your supervisor or admin
- Email: support@yourcompany.com
- Phone: [Your support number]

**For Administrators:**
- Contact super admin
- Email: admin@yourcompany.com
- Check ADMIN_GUIDE.md for advanced help

**Technical Issues:**
- Check DEVELOPER_GUIDE.md
- Check RUN_TESTS.md
- Contact IT support

---

## 📝 Tips for Success

### For Field Agents

✅ **Always enable GPS** before starting journey  
✅ **Take clear photos** of receipts  
✅ **Submit expenses daily** to avoid forgetting  
✅ **Add descriptions** to help admin understand  
✅ **Check your balance** regularly  
✅ **Keep app updated** to latest version

### For Administrators

✅ **Review expenses daily** to avoid backlog  
✅ **Use bulk approve** for green expenses to save time  
✅ **Always check receipts** before approving  
✅ **Provide clear rejection reasons** to help field agents  
✅ **Monitor trends** on dashboard  
✅ **Communicate with field agents** about expense policies

---

**Thank you for using FieldX!** 🚀

---

**Document Version:** 1.0.0  
**Last Updated:** 2025-11-16

