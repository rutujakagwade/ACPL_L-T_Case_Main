# Changelog

All notable changes to the FieldX project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.0.0] - 2024-11-24

### 🎉 Major Feature Release - Journey & Expense Enhancement

This release introduces significant enhancements to journey tracking, expense management, and reporting capabilities with new admin-configurable settings.

---

### ✨ Added

#### Journey Entry Flow Enhancements
- **Customer Name Field** - Track customer/client name for each journey
- **Nature of Work Field** - Multiline description of work performed (minimum 10 characters)
- **Type of Visit Dropdown** - Categorize visits into 5 types:
  - Sales Call
  - Service Call
  - Inspection
  - Group Visit
  - Machine Visit (with sub-dropdown for number of machines 1-10)
- **Machine Visit Cost Calculation** - Automatic cost calculation based on admin-configured rate
- **Site Location Capture** - Automatically capture end journey GPS location as site location
- **Enhanced Journey Model** - Added 6 new fields to Journey schema with backward compatibility

#### Expense Entry Flow Enhancements
- **Expense Category Field** - Categorize expenses as General or Journey-based
- **11 New Expense Types:**
  - Food
  - Lodging
  - Fuel
  - Tickets (Bus Ticket)
  - Car Rental
  - Courier
  - Toll
  - Local Purchase
  - Transport Charges
  - Office Expense
  - Others
- **Journey Selection** - Link expenses to specific journeys when category is "Journey Expense"
- **Enhanced Expense Model** - Added expenseCategory field with validation

#### Admin Settings & Configuration (NEW)
- **Settings Model** - New database model for system-wide configuration
- **Rate per KM Setting** - Configurable petrol expense calculation rate (default: ₹8/km)
- **Cost per Machine Visit Setting** - Configurable machine visit cost (default: ₹100/machine)
- **Admin Settings Page** - Professional UI for managing system settings
- **Inline Editing** - Edit settings directly with real-time validation
- **Audit Trail** - Track all settings changes with user and timestamp
- **Settings API** - RESTful endpoints for settings management

#### Report Generation Enhancements
- **New 12-Column Report Format:**
  1. Date
  2. Customer Name
  3. Nature of Work
  4. Site Location
  5. Travelling Amount (Tickets + Car Rental + Toll)
  6. Site Expenses (Courier + Local Purchase + Transport Charges + Office Expense)
  7. Lodging ROOM (Lodging)
  8. Total KM
  9. Petrol Expense (Total KM × Rate per KM)
  10. Machine Visit Cost
  11. Other Expense (Food + Others + Fuel)
  12. Total Amount
- **Expense Type Grouping** - Automatic categorization and summation by expense type
- **Journey-Based Grouping** - Group all expenses by their associated journey
- **Dynamic Rate Calculation** - Use admin-configured rate per KM for petrol expenses
- **Professional Excel Styling** - Enhanced formatting with headers, borders, and totals
- **Grand Total Row** - Sum of all columns with professional styling
- **Footer Notes** - Explanation of grouping logic and rate information
- **CSV Export** - Updated CSV format matching new 12-column structure

#### Mobile App Updates
- **Enhanced Journey Screen** - Added all new journey fields with conditional UI
- **Enhanced Expense Screen** - Added expense category and new expense types
- **Conditional Dropdowns** - Machine visit dropdown appears only when Machine Visit is selected
- **Journey Selection Picker** - Select from user's journeys for journey-based expenses
- **Form Validation** - Enhanced validation for all new fields

#### Web Admin Updates
- **Admin Settings Page** - New page at `/settings` route
- **Settings Management UI** - Professional interface for configuring system rates
- **Real-time Updates** - Settings changes immediately reflected in calculations

---

### 🔧 Changed

#### Backend
- **Journey Controller** - Updated to handle new fields and calculate machine visit costs
- **Expense Controller** - Updated to handle expense categories and new types
- **Report Controller** - Complete rewrite for new 12-column format (~200 lines changed)
- **Settings Controller** - New controller for settings management
- **Models Index** - Added Settings model export

#### Frontend
- **Journey Screen (Mobile)** - Complete UI overhaul with new fields (+120 lines)
- **Expense Screen (Mobile)** - Enhanced with category selection (+30 lines)
- **App.jsx (Web Admin)** - Added Settings route

#### Database
- **Journey Schema** - Added 6 new optional fields (backward compatible)
- **Expense Schema** - Added expenseCategory and updated type enum (backward compatible)
- **Settings Schema** - New schema for system configuration

---

### 📊 Statistics

- **Files Created:** 5
  - `packages/server/src/models/Settings.js` (145 lines)
  - `packages/server/src/controllers/settingsController.js` (227 lines)
  - `packages/server/src/routes/settings.js` (56 lines)
  - `packages/web-admin/src/pages/AdminSettings.jsx` (237 lines)
  - `packages/web-admin/src/pages/AdminSettings.css` (331 lines)

- **Files Modified:** 10
  - Journey Model (+43 lines)
  - Expense Model (+40 lines)
  - Journey Controller (+25 lines)
  - Expense Controller (+20 lines)
  - Report Controller (complete rewrite, ~200 lines changed)
  - Journey Screen Mobile (+120 lines)
  - Expense Screen Mobile (+30 lines)
  - Seed Script (+73 lines)
  - Server.js (+1 line)
  - Models Index (+2 lines)

- **Total Lines Added/Modified:** ~1,734 lines

---

### ⚠️ Breaking Changes

**None** - This release maintains full backward compatibility with existing data.

- All new fields are optional with sensible defaults
- Legacy expense types are preserved
- Existing journeys and expenses continue to work without modification
- No database migration required

---

### 🔄 Migration Notes

1. **Settings Initialization:**
   - Run seed script: `npm run seed` (in packages/server)
   - Or call API endpoint: `POST /api/settings/initialize`
   - Default values: Rate per KM = ₹8, Cost per Machine Visit = ₹100

2. **No Data Migration Required:**
   - All new fields are optional
   - Existing data remains fully functional
   - New features available immediately after settings initialization

---

### 📝 Documentation Updates

- Updated README.md with v2.0.0 features
- Updated CHANGELOG.md with comprehensive release notes
- Updated API_ENDPOINTS_SUMMARY.md with Settings endpoints
- Created docs/API_SETTINGS.md for Settings API documentation
- Updated docs/API_JOURNEYS.md with new journey fields
- Updated docs/API_EXPENSES.md with new expense types and categories
- Updated docs/API_REPORTS.md with new 12-column report format
- Updated USER_GUIDE.md with new workflows
- Updated ADMIN_GUIDE.md with settings configuration
- Updated DEVELOPER_GUIDE.md with API changes
- Updated PROJECT_STRUCTURE.md with new files
- Updated PROGRESS.md with current status

---

## [1.0.0] - 2025-11-16

### 🎉 Initial Release

First production-ready release of FieldX - Field Agent Expense & Travel Tracking System.

---

### ✨ Added

#### Backend (Node.js/Express)
- **Authentication System**
  - JWT-based authentication with access and refresh tokens
  - Password hashing with bcrypt (10 salt rounds)
  - Login, logout, and token refresh endpoints
  - Role-based access control (User, Admin, Superadmin)

- **Employee Management**
  - CRUD operations for employee accounts
  - Employee activation/deactivation
  - Department and designation tracking
  - Balance management

- **Journey Tracking**
  - GPS-based journey start/end tracking
  - Google Maps Distance Matrix API integration
  - Haversine formula fallback for distance calculation
  - Manual distance override option
  - Journey history and analytics

- **Expense Management**
  - Create expenses with categories (Food, Accessories, Other)
  - Link expenses to journeys
  - Standalone expenses support
  - File attachments (images, documents)
  - Expense filtering and search
  - Status tracking (Pending, Approved, Rejected)

- **Approval Workflow**
  - Three-tier distance approval (System, Manual, Admin)
  - Variance calculation and color coding (Green/Yellow/Red)
  - Bulk approve for low-variance expenses (≤10%)
  - Rejection with reason
  - Automatic balance update on approval

- **File Upload**
  - Cloudinary integration for cloud storage
  - Image upload (JPEG, PNG)
  - Document upload (PDF, DOC, DOCX)
  - File size validation (10MB limit)
  - Secure file URLs

- **Advance Payment System**
  - Advance request workflow
  - Advance approval/rejection
  - Balance tracking per employee
  - Balance deduction on expense approval
  - Month closing and carry forward

- **Dashboard & Reports**
  - Dashboard statistics (pending, approved, totals)
  - Employee statistics
  - Monthly trends
  - Category-wise breakdown
  - MongoDB aggregation queries

- **Audit Trail**
  - Comprehensive audit logging
  - Track all expense approvals/rejections
  - Track user actions
  - IP address and user agent logging

- **Security Features**
  - Helmet.js for security headers
  - Express rate limiting
  - CORS configuration
  - Input validation with Joi
  - Error handling middleware

#### Frontend - Web Admin (React)
- **Authentication**
  - Login page with form validation
  - Auth context with React Context API
  - Protected routes
  - Token management
  - Axios interceptors for auth headers

- **Approvals Interface**
  - Expense list with variance indicators
  - Expense detail modal
  - Journey map display (Google Maps)
  - Approve/Reject actions
  - Bulk approve functionality
  - Variance filters (Green/Yellow/Red)
  - Status tabs (Pending/Approved/Rejected)

- **UI Components**
  - Responsive design
  - Custom CSS styling
  - Reusable components
  - Loading states
  - Error handling

#### Mobile App (React Native/Expo)
- **Journey Tracking**
  - GPS permission handling
  - Location services integration (expo-location)
  - Start/End journey flow
  - Distance calculation display
  - Manual distance input
  - Journey history

- **Expense Submission**
  - Expense form with category selection
  - Camera photo capture (expo-image-picker)
  - Gallery photo selection
  - Document picker (expo-document-picker)
  - Image compression (1200px, 70% quality)
  - File upload to Cloudinary

- **Offline Support**
  - Offline queue management
  - Auto-sync when online
  - Network state detection (@react-native-community/netinfo)
  - Local storage (AsyncStorage)
  - Secure token storage (expo-secure-store)

- **User Features**
  - Login/Logout
  - View expense history
  - Request advances
  - Check balance
  - GPS prompt for location services

#### Desktop App (Electron)
- **Windows Desktop Application**
  - Electron wrapper for web admin
  - Application menu
  - Keyboard shortcuts
  - Window management
  - NSIS installer
  - Secure context isolation
  - Auto-updater ready

#### DevOps & Deployment
- **Docker Support**
  - Multi-container setup (MongoDB, Backend, NGINX)
  - Docker Compose orchestration
  - Production-ready Dockerfile
  - Health checks
  - Volume management

- **NGINX Configuration**
  - Reverse proxy for backend API
  - Static file serving for web admin
  - SSL/HTTPS support (commented for easy setup)
  - Gzip compression
  - Security headers
  - SPA routing support

- **Deployment Scripts**
  - Database seed script (default users)
  - Environment configuration templates
  - PM2 process management support

#### Documentation
- **User Documentation**
  - README.md - Project overview
  - USER_GUIDE.md - End user guide (50+ pages)
  - ADMIN_GUIDE.md - Administrator guide (50+ pages)

- **Developer Documentation**
  - DEVELOPER_GUIDE.md - Development guide (40+ pages)
  - API Documentation (8 files covering all endpoints)
  - STEP Summaries (15 files documenting development process)
  - Code comments and JSDoc

- **Deployment Documentation**
  - DEPLOYMENT.md - Comprehensive VPS deployment guide (1000+ lines)
  - RUN_TESTS.md - Testing guide
  - Docker documentation

- **Project Documentation**
  - PROJECT_COMPLETE.md - Project completion report
  - PROGRESS.md - Development progress tracking
  - CHANGELOG.md - This file
  - LICENSE - MIT License

#### Testing
- **Backend Automated Tests**
  - 120 test cases across 8 test suites
  - Authentication tests (10 tests)
  - Employee management tests (22 tests)
  - Journey tracking tests (22 tests)
  - Expense management tests (20 tests)
  - Approval workflow tests (14 tests)
  - File upload tests (10 tests)
  - Advance payment tests (12 tests)
  - Dashboard tests (10 tests)

- **Manual Testing**
  - Web admin test cases (20+ scenarios)
  - Mobile app test cases (15+ scenarios)
  - Desktop app test cases (10+ scenarios)
  - Integration test scenarios (5+ scenarios)

---

### 🔧 Technical Details

#### Dependencies
- **Backend:** express@4.18.2, mongoose@8.0.3, jsonwebtoken@9.0.2, bcrypt@5.1.1, joi@17.11.0, multer@1.4.5-lts.1, cloudinary@1.41.0, axios@1.6.2, helmet@7.1.0, express-rate-limit@7.1.5, winston@3.11.0
- **Web Admin:** react@18.2.0, react-router-dom@6.20.1, axios@1.6.2, date-fns@3.0.0, vite@5.0.8
- **Mobile:** react-native@0.72.6, expo@~49.0.15, @react-navigation/native@6.1.9, expo-location@~16.1.0, expo-image-picker@~14.3.2, expo-document-picker@~11.5.4, @react-native-async-storage/async-storage@1.19.5
- **Desktop:** electron@28.0.0, electron-builder@24.9.1

#### System Requirements
- Node.js 18+
- MongoDB 6.0+
- Ubuntu 22.04 LTS (production)
- Android 5.0+ (mobile app)
- Windows 10+ (desktop app)

---

### 📊 Statistics

- **Total Files:** 110+
- **Lines of Code:** 19,000+
- **API Endpoints:** 35+
- **Test Cases:** 170+
- **Documentation Files:** 40+
- **Development Steps:** 15 (all complete)

---

### 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation with Joi
- Rate limiting on API endpoints
- CORS configuration
- Security headers (Helmet.js)
- Secure file storage (Cloudinary)
- Audit trail for all actions
- Context isolation in Electron

---

### 🌐 Deployment

- VPS deployment support (DigitalOcean, AWS EC2, Azure VM, GCP Compute Engine)
- Docker containerization
- NGINX reverse proxy
- SSL/HTTPS with Let's Encrypt
- PM2 process management
- Database backup strategy
- Monitoring and maintenance procedures

---

### 📝 Known Issues

- MongoDB setup required for running backend tests (not a bug, just prerequisite)
- Google Maps API key optional (Haversine fallback working)
- Cloudinary optional for testing (file upload tests may need modification)

---

### 🎯 Future Enhancements (Not in v1.0.0)

- iOS mobile app support
- macOS desktop app support
- Real-time notifications (WebSocket)
- Advanced analytics and reporting
- Multi-currency support
- Multi-language support (i18n)
- Export to Excel/PDF
- Email notifications
- SMS notifications
- Geofencing for journey validation
- Expense policy enforcement
- Receipt OCR (text extraction)
- Integration with accounting software
- Mobile app on Google Play Store
- Progressive Web App (PWA) version

---

## Version History

### [1.0.0] - 2025-11-16
- Initial production release
- All 15 development steps complete
- Full feature set implemented
- Comprehensive documentation
- Production-ready deployment

---

## Upgrade Guide

### From Development to Production

1. **Update Environment Variables:**
   - Change JWT secrets to strong random values
   - Set CORS_ORIGIN to your domain
   - Configure Google Maps API key (optional)
   - Configure Cloudinary credentials (optional)
   - Set NODE_ENV=production

2. **Change Default Passwords:**
   - Log in as superadmin
   - Change all default user passwords immediately
   - Or delete default users and create new ones

3. **Configure SSL:**
   - Follow DEPLOYMENT.md SSL setup section
   - Use Let's Encrypt for free SSL certificates

4. **Set Up Backups:**
   - Configure daily database backups
   - Test restore procedure

5. **Enable Monitoring:**
   - Set up PM2 monitoring
   - Configure log rotation
   - Set up uptime monitoring

---

## Support

For issues, questions, or contributions:
- Check documentation in `docs/` folder
- Review USER_GUIDE.md, ADMIN_GUIDE.md, DEVELOPER_GUIDE.md
- Check DEPLOYMENT.md for deployment issues
- Contact: support@yourcompany.com

---

## License

MIT License - See LICENSE file for details

---

## Contributors

- FieldX Development Team
- [Your Name/Organization]

---

**Thank you for using FieldX!** 🚀

---

**Changelog Version:** 1.0.0  
**Last Updated:** 2025-11-16

