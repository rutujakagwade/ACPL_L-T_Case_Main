# FieldX Android Admin

React Native + Expo Android admin application for FieldX with complete feature parity to the web admin panel.

## Features

- **Authentication & RBAC**: Strict role-based access control - only admin and superadmin users can access
- **Dashboard**: KPIs, statistics, and recent activity
- **User Management**: Create, read, update, and delete users
- **Expense Approval**: Review and approve/reject expense submissions
- **Journey Approval**: Review and approve/reject journey submissions
- **User Balances**: View and manage user account balances
- **Reports**: Generate and download Excel/CSV expense reports
- **Admin Settings**: Configure rate per KM and cost per machine visit
- **Audit Logs**: View system audit trail with pagination

## Tech Stack

- **React Native**: 0.72.10
- **Expo**: ~49.0.15
- **Navigation**: React Navigation (Drawer + Stack)
- **UI**: React Native Paper
- **API**: Axios
- **Storage**: Expo SecureStore

## Installation

```bash
cd packages/android-admin
npm install
```

## Configuration

Update the API base URL in `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://YOUR_SERVER_IP:5000/api';
```

## Running the App

### Development

```bash
npm start
```

### Android Build

```bash
# Preview build (APK)
eas build --profile preview --platform android

# Production build (AAB)
eas build --profile production --platform android
```

## Project Structure

```
packages/android-admin/
├── src/
│   ├── components/       # Reusable UI components
│   ├── context/          # AuthContext for authentication
│   ├── screens/          # All screen components
│   │   ├── LoginScreen.jsx
│   │   ├── DashboardScreen.jsx
│   │   ├── UsersScreen.jsx
│   │   ├── UserDetailScreen.jsx
│   │   ├── ExpensesScreen.jsx
│   │   ├── ExpenseDetailScreen.jsx
│   │   ├── JourneysScreen.jsx
│   │   ├── JourneyDetailScreen.jsx
│   │   ├── BalancesScreen.jsx
│   │   ├── ReportsScreen.jsx
│   │   ├── SettingsScreen.jsx
│   │   └── AuditLogsScreen.jsx
│   ├── services/         # API client
│   │   └── api.js
│   ├── navigation/       # Navigation configuration
│   └── utils/            # Helper functions
├── App.js                # Main app entry point
├── app.json              # Expo configuration
├── package.json          # Dependencies
└── README.md             # This file
```

## Authentication

The app implements strict role-based access control:

- **Login Screen**: Validates credentials via JWT
- **Role Check**: Only allows `role === 'admin'` OR `role === 'superadmin'`
- **Access Denied**: Users with `role === 'user'` are blocked with error message
- **Secure Storage**: Tokens stored in Expo SecureStore

## API Integration

All API calls use the same endpoints as the web admin:

- `/api/auth/*` - Authentication
- `/api/users/*` - User management
- `/api/expenses/*` - Expense operations
- `/api/journeys/*` - Journey operations
- `/api/reports/*` - Report generation
- `/api/settings/*` - Admin settings
- `/api/audit/*` - Audit logs

## Version

**v2.0.0** - Initial release with complete feature parity to web admin

## License

Proprietary - FieldX Project

