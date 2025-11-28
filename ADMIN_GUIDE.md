# FieldX - Administrator Guide

**Version:** 1.0.0  
**Last Updated:** 2025-11-16  
**For:** System Administrators and Super Administrators

---

## 📋 Table of Contents

1. [Introduction](#introduction)
2. [System Administration](#system-administration)
3. [User Management](#user-management)
4. [Expense Approval Workflows](#expense-approval-workflows)
5. [Advance Payment Management](#advance-payment-management)
6. [Reports and Analytics](#reports-and-analytics)
7. [Month Closing Procedures](#month-closing-procedures)
8. [System Configuration](#system-configuration)
9. [Security and Access Control](#security-and-access-control)
10. [Troubleshooting](#troubleshooting)
11. [Best Practices](#best-practices)

---

## 🎯 Introduction

### Purpose of This Guide

This guide is for administrators who manage the FieldX system, including:
- User account management
- Expense approval workflows
- Advance payment processing
- System configuration
- Security management
- Reporting and analytics

### Administrator Roles

**Super Administrator:**
- Full system access
- User management (create, edit, delete)
- System configuration
- All admin functions

**Administrator:**
- Expense approval
- Advance payment processing
- View reports
- Limited user management

**User (Field Agent):**
- Submit expenses
- Track journeys
- Request advances
- View own data only

---

## 🔧 System Administration

### Accessing the Admin Panel

**Web Browser:**
1. Navigate to: `https://yourdomain.com`
2. Log in with admin credentials
3. You'll see the Approvals dashboard

**Desktop Application:**
1. Launch FieldX Admin app
2. Log in with admin credentials
3. Same interface as web version

---

### System Health Monitoring

**Check System Status:**

1. **Backend API Health:**
   - Visit: `https://yourdomain.com/health`
   - Should return: `{"status": "healthy"}`

2. **Database Connection:**
   - Check backend logs
   - Verify MongoDB is running

3. **File Storage:**
   - Verify Cloudinary is accessible
   - Check file upload functionality

**Monitoring Tools:**
- PM2 dashboard (if using PM2)
- Server logs: `/var/log/nginx/` (NGINX)
- Application logs: `packages/server/logs/`

---

### Database Management

**Backup Database:**

```bash
# Run backup script (if configured)
~/backup-db.sh

# Manual backup
mongodump --uri="mongodb://admin:PASSWORD@localhost:27017/fieldx?authSource=admin" --out=/path/to/backup
```

**Restore Database:**

```bash
mongorestore --uri="mongodb://admin:PASSWORD@localhost:27017/fieldx?authSource=admin" /path/to/backup/fieldx
```

**Database Maintenance:**
- Schedule daily backups (recommended: 2 AM)
- Keep last 7 days of backups
- Monitor database size
- Clean up old audit logs (optional)

---

## 👥 User Management

### Creating New Users

**Via Web Interface:**

1. Click "Employees" in navigation
2. Click "Add Employee" button
3. Fill in required fields:
   - **Name:** Full name
   - **Email:** Unique email address (used for login)
   - **Phone:** Contact number
   - **Department:** e.g., Sales, Operations
   - **Designation:** e.g., Field Agent, Manager
   - **Role:** User, Admin, or Superadmin
   - **Joining Date:** Employment start date
4. Click "Save"
5. System generates temporary password
6. Share credentials with user securely

**Default Password:**
- System generates random password
- User should change on first login
- Or admin can set custom password

---

### Editing User Details

1. Go to "Employees"
2. Click on employee name
3. Edit fields as needed
4. Click "Update"

**Editable Fields:**
- Name
- Phone
- Department
- Designation
- Role (be careful with role changes!)
- Active status

**Non-Editable Fields:**
- Email (used as unique identifier)
- Employee ID (auto-generated)
- Joining date (historical record)

---

### Deactivating Users

**When to Deactivate:**
- Employee leaves company
- Temporary suspension
- Account security issue

**How to Deactivate:**
1. Go to "Employees"
2. Click on employee
3. Click "Deactivate" button
4. Confirm action

**Effects:**
- User cannot log in
- All data is preserved
- Can be reactivated later

**Reactivating:**
1. Click on deactivated employee
2. Click "Activate" button

---

### Resetting Passwords

**Via Backend (SSH access required):**

```bash
# Connect to server
ssh user@your-server

# Run password reset script
cd ~/fieldx/packages/server
node scripts/resetPassword.js user@example.com
```

**Security Note:**
- Never share passwords via email
- Use secure channels (in-person, encrypted messaging)
- Require password change on first login

---

### Managing User Balances

**View Balance:**
1. Go to "Employees"
2. Click on employee
3. See "Current Balance" field

**Balance Changes:**
- **Increases:** When advance is approved
- **Decreases:** When expense is approved
- **Manual Adjustment:** (Super admin only)

**Manual Balance Adjustment:**
(Feature to be added - currently automatic only)

---

## 💰 Expense Approval Workflows

### Understanding the Approval Process

**Expense Lifecycle:**
1. **Submitted:** Field agent submits expense
2. **Pending:** Waiting for admin review
3. **Approved:** Admin approves (balance updated)
4. **Rejected:** Admin rejects (with reason)

---

### Reviewing Expenses

**Approvals Dashboard:**

1. **Pending Tab:**
   - All expenses waiting for review
   - Sorted by submission date (newest first)

2. **Approved Tab:**
   - All approved expenses
   - Historical record

3. **Rejected Tab:**
   - All rejected expenses
   - Includes rejection reasons

**Expense Card Information:**
- Employee name and photo
- Expense amount (₹)
- Submission date
- Category (Food/Accessories/Other)
- Variance indicator (Green/Yellow/Red)

---

### Variance System Explained

**What is Variance?**
Variance is the percentage difference between system-calculated distance and manually-entered distance.

**Formula:**
```
Variance = |System Distance - Manual Distance| / System Distance × 100%
```

**Color Coding:**
- **Green (≤10%):** Low variance - likely accurate
- **Yellow (10-20%):** Moderate variance - review recommended
- **Red (>20%):** High variance - requires careful review

**Why Variance Matters:**
- Helps identify potential errors
- Flags unusual distance claims
- Enables bulk approval of accurate expenses
- Improves efficiency

---

### Approval Options

**Three Distance Options:**

1. **System Distance:**
   - Calculated by Google Maps API or Haversine formula
   - Based on GPS coordinates
   - Most accurate for normal routes
   - **Use when:** GPS data is reliable

2. **Manual Distance:**
   - Entered by field agent
   - May include detours, traffic
   - **Use when:** Agent has valid reason for difference

3. **Admin Distance:**
   - You enter custom distance
   - Override both system and manual
   - **Use when:** You have better information

**Choosing the Right Option:**
- **Green expenses:** Usually safe to use system distance
- **Yellow expenses:** Review journey map, consider manual distance
- **Red expenses:** Investigate, may need admin distance or rejection

---

### Approving Expenses

**Individual Approval:**

1. Click on expense card
2. Expense detail modal opens
3. Review all information:
   - Employee details
   - Expense amount and category
   - Description
   - Attached files (receipts)
   - Journey details (if linked)
   - Journey map (if available)
   - Distance options

4. View attached files:
   - Click on file thumbnails
   - Verify receipts are valid
   - Check amounts match

5. Choose approval option:
   - Select "System Distance" (default)
   - OR select "Manual Distance"
   - OR enter "Admin Distance"

6. Click "Approve" button
7. Expense is approved
8. Employee balance is updated
9. Modal closes

**What Happens on Approval:**
- Expense status → Approved
- Employee balance decreases by expense amount
- Audit log entry created
- Employee can see approval in mobile app

---

### Bulk Approval

**For Green Expenses (≤10% variance):**

1. Ensure you're on "Pending" tab
2. Click "Bulk Approve Green" button
3. Confirmation dialog appears
4. Click "Confirm"
5. All green expenses are approved with system distance
6. Success message shows count

**Benefits:**
- Saves time on low-risk expenses
- Focuses your attention on high-variance expenses
- Improves approval efficiency

**Caution:**
- Still review receipts periodically
- Monitor for patterns of abuse
- Can always review individually if unsure

---

### Rejecting Expenses

**When to Reject:**
- Invalid receipt
- Expense not work-related
- Duplicate submission
- Amount doesn't match receipt
- Policy violation
- Suspicious activity

**How to Reject:**

1. Click on expense
2. Review details
3. Enter rejection reason (required)
   - Be specific and clear
   - Help employee understand
   - Example: "Receipt shows personal item, not work-related"
4. Click "Reject" button
5. Expense is rejected
6. Employee sees rejection with reason

**Best Practices:**
- Always provide clear reason
- Be professional and constructive
- Suggest corrections if applicable
- Follow up with employee if needed

---

### Filtering and Searching

**Filter by Variance:**
- Click "Green" → See only green expenses
- Click "Yellow" → See only yellow expenses
- Click "Red" → See only red expenses
- Click "All" → See all expenses

**Filter by Status:**
- "Pending" tab → Needs review
- "Approved" tab → Already approved
- "Rejected" tab → Already rejected

**Search (if implemented):**
- Search by employee name
- Search by date range
- Search by amount range
- Search by category

---

## 💵 Advance Payment Management

### Understanding Advances

**What is an Advance?**
An advance is money given to an employee before expenses are incurred. It's tracked as a balance and deducted when expenses are approved.

**Advance Workflow:**
1. Employee requests advance (with reason)
2. Admin reviews request
3. Admin approves or rejects
4. If approved, employee balance increases
5. As expenses are approved, balance decreases
6. At month-end, remaining balance carries forward

---

### Reviewing Advance Requests

**Advances Dashboard:**

1. Click "Advances" in navigation
2. See all advance requests:
   - **Pending:** Need review
   - **Approved:** Already approved
   - **Rejected:** Already rejected

**Advance Request Information:**
- Employee name
- Requested amount
- Request date
- Reason/description
- Current balance

---

### Approving Advances

1. Click on advance request
2. Review details:
   - Employee information
   - Requested amount
   - Reason
   - Current balance
   - Previous advance history
3. Verify amount is reasonable
4. Click "Approve" button
5. Employee balance increases
6. Employee is notified

**Considerations:**
- Check employee's current balance
- Review past advance history
- Verify reason is valid
- Consider company policy limits
- Check for pending expenses

---

### Rejecting Advances

1. Click on advance request
2. Enter rejection reason
3. Click "Reject" button
4. Employee is notified with reason

**Common Rejection Reasons:**
- Amount too high
- Insufficient justification
- Pending expenses not settled
- Policy violation
- Recent advance not settled

---

### Month Closing for Advances

**End of Month Process:**

1. Review all pending advances
2. Approve or reject all requests
3. Check employee balances
4. Balances automatically carry forward to next month
5. Generate month-end report (if available)

**Balance Carry Forward:**
- Positive balance → Carries to next month
- Employee can continue using balance
- No expiration (unless policy states otherwise)

---

## 📊 Reports and Analytics

### Dashboard Overview

**Access Dashboard:**
1. Click "Dashboard" in navigation
2. See key metrics and charts

**Dashboard Metrics:**

1. **Pending Expenses:**
   - Count of expenses waiting for approval
   - Total amount pending

2. **Approved Expenses:**
   - Count of approved expenses (this month)
   - Total amount approved

3. **Total Employees:**
   - Active employee count

4. **Monthly Trends:**
   - Expense trends over time
   - Chart showing monthly totals

5. **Category Breakdown:**
   - Pie chart of expenses by category
   - Food vs Accessories vs Other

6. **Department Breakdown:**
   - Expenses by department

---

### Expense Report Generation (NEW)

**Overview:**

The Expense Report Generation feature allows administrators to create comprehensive expense reports in Excel or CSV format with customizable filters.

**Access:**
1. Navigate to "Reports" in the main menu
2. Only Admin and Super Admin roles can access this feature

**Generating a Report:**

**Step 1: Select Date Range**
1. Click on the "From" date picker
2. Select the start date for your report
3. Click on the "To" date picker
4. Select the end date for your report
5. The system will display the selected range below the date pickers

**Step 2: Choose Employee Filter (Optional)**
1. Use the "Employee" dropdown to select a specific employee
2. Or leave as "All Employees" to include all employees
3. **Note:** Admins can only see their assigned employees; Super Admins can see all employees

**Step 3: Select Status Filter**
1. Choose from the following options:
   - **All:** Include all expenses regardless of status
   - **Approved:** Only approved expenses
   - **Pending:** Only pending expenses
   - **Rejected:** Only rejected expenses

**Step 4: Choose Report Format**
1. Select your preferred format:
   - **Excel (.xlsx):** Recommended for comprehensive reports with multiple sheets and formatting
   - **CSV (.csv):** Simple comma-separated file for importing into other systems

**Step 5: Generate Report**
1. Click the "Generate & Download Report" button
2. Wait for the report to be generated (usually takes a few seconds)
3. The file will automatically download to your browser's download folder

**Report Contents:**

**Excel Format (3 Sheets):**

**Sheet 1: Summary**
- Report title and date range
- Employee name (if single employee selected)
- Summary statistics:
  - Total Expenses Count
  - Total Approved/Pending/Rejected Expenses
  - Grand Total KM
  - Grand Total KM Cost (₹)
  - Grand Total Expense Amount (₹)
  - Grand Total Amount (₹)

**Sheet 2: Expense Details**
Contains 12 columns with detailed expense information:

| Column | Description |
|--------|-------------|
| Date of Expense | Date when expense was created (DD/MM/YYYY) |
| Customer Name | Journey name (customer visited) or "N/A" |
| Nature of Work | Expense type (Journey/Food/Accessories/Other) |
| Site Location | Journey end location or "N/A" |
| Expense Type | Type of expense submission |
| Total KM | Total distance traveled |
| KM Cost (₹) | Distance cost (Total KM × ₹8) |
| Expense Amount (₹) | Actual expense amount submitted |
| Total Amount (₹) | Sum of KM Cost + Expense Amount |
| Status | Expense status (Pending/Approved/Rejected) |
| Approved By | Admin who approved or "N/A" |
| Approved Date | Date of approval (DD/MM/YYYY) or "N/A" |

**Features:**
- Professional formatting with blue header (#4299E1)
- Borders on all cells
- Currency columns formatted with ₹ symbol
- Auto-fit column widths
- Frozen header row
- Subtotals for each employee (if multiple employees)
- Grand total row at the bottom

**Sheet 3: Employee-wise Summary** (only if multiple employees)
- Employee Name
- Total Expenses
- Total KM
- Total KM Cost (₹)
- Total Expense Amount (₹)
- Total Amount (₹)

**CSV Format:**
- Single file with all expense details
- Same columns as Excel Sheet 2
- Header row included
- Comma-separated values
- Dates formatted as DD/MM/YYYY
- Currency values with 2 decimal places

**Important Notes:**

1. **Distance Rate:** The distance rate is fixed at ₹8 per kilometer

2. **Journey Association:** Some expenses may not have an associated journey (e.g., food, accessories). In such cases:
   - Customer Name: "N/A"
   - Site Location: "N/A"
   - Total KM: 0
   - KM Cost: ₹0

3. **Rate Limiting:** You can generate a maximum of 10 reports per hour. If you exceed this limit, you'll receive an error message.

4. **RBAC Compliance:**
   - **Super Admins:** Can generate reports for all employees
   - **Admins:** Can only generate reports for their assigned employees

5. **Audit Logging:** Every report generation is logged in the system for audit purposes

**Troubleshooting:**

**Error: "No expenses found for the selected criteria"**
- Solution: Adjust your date range or filters to include more data

**Error: "Too many report requests. Please try again later."**
- Solution: You've exceeded the rate limit of 10 reports per hour. Wait and try again later.

**Error: "Start date must be before or equal to end date"**
- Solution: Check your date range and ensure the start date is before the end date

**Report download not starting:**
- Solution: Check your browser's pop-up blocker settings
- Solution: Ensure you have write permissions to your download folder

**Excel file won't open:**
- Solution: Ensure you have Microsoft Excel or a compatible spreadsheet application installed
- Solution: Try downloading the CSV format instead

---
   - Helps identify high-spending areas

---

### Generating Reports

**Available Reports:**
(Current version - basic reports via dashboard)

**Future Reports (to be added):**
- Employee expense report
- Department expense report
- Date range report
- Category report
- Export to Excel/PDF

**Manual Report Generation:**
(Use database queries or export data)

---

### Analyzing Trends

**What to Look For:**

1. **Unusual Spikes:**
   - Sudden increase in expenses
   - May indicate event or issue

2. **High-Variance Patterns:**
   - Employee consistently has red expenses
   - May need training or investigation

3. **Category Trends:**
   - Which categories are most common
   - Budget planning

4. **Department Trends:**
   - Which departments spend most
   - Resource allocation

---

## 📅 Month Closing Procedures

### Month-End Checklist

**Week Before Month-End:**
- [ ] Remind employees to submit all expenses
- [ ] Review pending expenses daily
- [ ] Process advance requests

**Last Day of Month:**
- [ ] Review all pending expenses
- [ ] Approve or reject all expenses
- [ ] Process all advance requests
- [ ] Verify all balances are correct

**First Day of New Month:**
- [ ] Generate month-end report
- [ ] Review carried-forward balances
- [ ] Communicate with employees about pending items
- [ ] Archive previous month data (if needed)

---

### Balance Carry Forward

**Automatic Process:**
- Employee balances automatically carry to next month
- No manual intervention needed
- Audit trail maintained

**Verification:**
1. Check employee balances on last day
2. Verify same balances on first day of new month
3. Investigate any discrepancies

---

## ⚙️ System Configuration

### Environment Variables

**Critical Settings:**
(Located in `.env` file on server)

```env
# JWT Secrets (NEVER share!)
JWT_SECRET=your_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here

# Database
MONGODB_URI=mongodb://...

# API Keys
GOOGLE_MAPS_API_KEY=your_key_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Distance Rate (₹ per km)
DEFAULT_DISTANCE_RATE=8
```

**Changing Distance Rate:**
1. SSH to server
2. Edit `.env` file
3. Change `DEFAULT_DISTANCE_RATE` value
4. Restart backend: `pm2 restart fieldx-api`

---

### API Key Management

**Google Maps API:**
- Used for distance calculation
- Fallback to Haversine if not configured
- Get key: https://console.cloud.google.com/
- Enable "Distance Matrix API"

**Cloudinary:**
- Used for file storage
- Required for file uploads
- Get credentials: https://cloudinary.com/

**Updating API Keys:**
1. SSH to server
2. Edit `.env` file
3. Update key values
4. Restart backend

---

## 🔐 Security and Access Control

### Role-Based Access Control

**Roles and Permissions:**

| Feature | User | Admin | Superadmin |
|---------|------|-------|------------|
| Submit Expenses | ✅ | ✅ | ✅ |
| Track Journeys | ✅ | ✅ | ✅ |
| Request Advances | ✅ | ✅ | ✅ |
| Approve Expenses | ❌ | ✅ | ✅ |
| Approve Advances | ❌ | ✅ | ✅ |
| View Reports | ❌ | ✅ | ✅ |
| Manage Users | ❌ | Limited | ✅ |
| System Config | ❌ | ❌ | ✅ |

---

### Password Security

**Password Requirements:**
- Minimum 8 characters
- Mix of letters and numbers
- Special characters recommended

**Best Practices:**
- Change default passwords immediately
- Use strong, unique passwords
- Never share passwords
- Reset passwords periodically
- Use password manager

---

### Audit Trail

**What is Logged:**
- All expense approvals/rejections
- All advance approvals/rejections
- User logins
- User creation/modification
- System configuration changes

**Viewing Audit Logs:**
(Access via database or future admin panel feature)

```bash
# View logs in database
mongosh
use fieldx
db.audits.find().sort({timestamp: -1}).limit(10)
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue: Expenses Not Showing**
- **Check:** Internet connection
- **Check:** Browser cache (clear and refresh)
- **Check:** Backend server status
- **Solution:** Refresh page, check server logs

**Issue: Cannot Approve Expense**
- **Check:** User role (must be Admin or Superadmin)
- **Check:** Expense status (must be Pending)
- **Check:** Internet connection
- **Solution:** Verify role, check status

**Issue: Journey Map Not Loading**
- **Check:** Google Maps API key configured
- **Check:** Internet connection
- **Check:** GPS coordinates valid
- **Solution:** Verify API key, check coordinates

**Issue: File Upload Failing**
- **Check:** Cloudinary configured
- **Check:** File size (max 10MB)
- **Check:** File type (JPEG, PNG, PDF, DOC)
- **Solution:** Verify Cloudinary, check file

---

### System Maintenance

**Regular Tasks:**
- [ ] Daily: Review pending expenses
- [ ] Daily: Check system health
- [ ] Weekly: Review reports and trends
- [ ] Weekly: Check database backups
- [ ] Monthly: Month-end closing
- [ ] Monthly: Review user accounts
- [ ] Quarterly: Security audit
- [ ] Yearly: System updates

---

## ✅ Best Practices

### Expense Approval

✅ **Review daily** to avoid backlog  
✅ **Use bulk approve** for green expenses  
✅ **Always check receipts** before approving  
✅ **Provide clear rejection reasons**  
✅ **Be consistent** in approval criteria  
✅ **Communicate policies** to field agents  
✅ **Monitor trends** for unusual patterns  
✅ **Document decisions** for high-value expenses

### User Management

✅ **Deactivate** users who leave immediately  
✅ **Review roles** periodically  
✅ **Use strong passwords**  
✅ **Train new users** on system  
✅ **Monitor user activity** for security  
✅ **Keep contact info** up to date

### System Administration

✅ **Backup database** daily  
✅ **Monitor system health** regularly  
✅ **Keep software updated**  
✅ **Review logs** for errors  
✅ **Test backups** periodically  
✅ **Document changes** to configuration  
✅ **Have disaster recovery plan**

---

## 📞 Support

**For System Issues:**
- Check DEPLOYMENT.md for server issues
- Check RUN_TESTS.md for testing issues
- Check DEVELOPER_GUIDE.md for technical details

**For User Support:**
- Refer to USER_GUIDE.md
- Provide training to new users
- Create internal FAQ

**For Technical Support:**
- Contact IT department
- Email: support@yourcompany.com
- Phone: [Your support number]

---

**Thank you for administering FieldX!** 🚀

---

**Document Version:** 1.0.0  
**Last Updated:** 2025-11-16

