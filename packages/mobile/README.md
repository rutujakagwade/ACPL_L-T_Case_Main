# FieldX Mobile App

React Native mobile application for field agents to track journeys and submit expenses.

## 🚀 Features

- **Journey Tracking**: GPS-based journey tracking with start/end flow
- **Journey History**: View all past journeys with search functionality
- **Expense Submission**: Submit expenses with photo/document proof
- **Expense History**: View all submitted expenses with status filtering (pending/approved/rejected)
- **Offline Support**: Queue expenses when offline, auto-sync when online
- **Image Compression**: Automatic image compression before upload
- **File Upload**: Support for photos and documents (PDF, DOC)
- **GPS Permission Handling**: User-friendly permission requests
- **Network Status**: Real-time network status monitoring

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (for iOS development) or Android Emulator (for Android development)
- Physical device with Expo Go app (recommended for GPS testing)

## 🛠️ Installation

1. Navigate to mobile package directory:
```bash
cd packages/mobile
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
API_BASE_URL=http://your-server-url:5000/api
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## 🏃 Running the App

### Start Expo Development Server
```bash
npm start
```

### Run on iOS Simulator
```bash
npm run ios
```

### Run on Android Emulator
```bash
npm run android
```

### Run on Physical Device
1. Install Expo Go app from App Store or Play Store
2. Scan QR code from terminal
3. App will load on your device

## 📱 Screens

### Journey Screen
- Start/End journey tracking
- GPS permission handling
- Real-time location display
- Manual distance input option
- GPS status indicator

### Journey History Screen
- View all past journeys (active/completed/cancelled)
- Search by journey name or location
- Pull-to-refresh functionality
- Tap to view journey details
- Status-based color coding

### Expense Screen
- Category selection (Food/Accessories/Other)
- Description and amount input
- Photo capture and gallery picker
- Document picker (PDF, DOC)
- Offline queue support
- Network status indicator

### Expense History Screen
- View all submitted expenses
- Filter by status (All/Pending/Approved/Rejected)
- Display submitted amount and approved amount
- Show balance deducted for approved expenses
- View admin notes and approval dates
- Status-based color coding (Yellow=Pending, Green=Approved, Red=Rejected)
- Pull-to-refresh functionality
- Journey details for journey-type expenses
- **Tap any expense card to view full details**

### Expense Detail Screen (NEW)
- Comprehensive expense information display
- View all expense fields:
  - Expense type with icon
  - Status badge with color coding
  - Expense date and submission date
  - Description or journey route
  - Distance breakdown (system/manual/admin) for journey expenses
  - GPS offline indicator
  - Submitted amount, approved amount, balance deducted
  - Admin notes (if any)
  - Approval/rejection date and information
  - Expense ID
- **Edit button** for pending expenses (navigates to edit screen)
- **Back button** to return to expense history
- Scrollable view for long content
- Professional card-based layout

### Expense Edit Screen (NEW)
- Edit pending expenses only (approved/rejected cannot be edited)
- Pre-populated form with existing expense data
- Editable fields:
  - **Expense Type** (Journey/Food/Accessories/Other)
  - **Date** (date picker)
  - **Description** (text input)
  - **Amount** (numeric input)
  - **Manual Distance** (for journey expenses only)
- Form validation:
  - Amount must be greater than 0
  - Description is required
  - Distance validation for journey expenses
- Real-time error messages
- **Save button** to update expense via API
- **Cancel button** to discard changes
- Loading state during API call
- Success/error alerts
- Automatic navigation back to detail view on success

### Profile Screen
- View user profile information
- Logout functionality

## 🔑 Key Technologies

- **React Native**: 0.72.6
- **Expo**: ~49.0.15
- **React Navigation**: 6.x
- **expo-location**: GPS tracking
- **expo-image-picker**: Photo capture/selection
- **expo-document-picker**: Document selection
- **expo-image-manipulator**: Image compression
- **expo-secure-store**: Secure token storage
- **AsyncStorage**: Offline queue storage
- **NetInfo**: Network status monitoring
- **Axios**: HTTP client

## 📂 Project Structure

```
packages/mobile/
├── App.js                          # Main app entry point with tab navigation
├── app.json                        # Expo configuration
├── babel.config.js                 # Babel configuration
├── package.json                    # Dependencies
├── .env.example                    # Environment variables template
└── src/
    ├── screens/
    │   ├── LoginScreen.jsx         # User login screen
    │   ├── RegisterScreen.jsx      # User registration screen
    │   ├── JourneyScreen.jsx       # Journey tracking screen
    │   ├── JourneyHistoryScreen.jsx # Journey history with search
    │   ├── JourneyDetailScreen.jsx # Journey detail view
    │   ├── ExpenseScreen.jsx       # Expense submission screen
    │   ├── ExpenseHistoryScreen.jsx # Expense history with filtering
    │   ├── ExpenseDetailScreen.jsx # Detailed expense view (NEW)
    │   ├── ExpenseEditScreen.jsx   # Edit pending expenses (NEW)
    │   └── ProfileScreen.jsx       # User profile screen
    ├── components/
    │   ├── GPSPrompt.jsx           # GPS permission prompt
    │   └── FileUploader.jsx        # File upload component
    ├── hooks/
    │   └── useLocation.js          # Location tracking hook
    ├── services/
    │   └── api.js                  # API service with auth, journey, expense endpoints
    └── utils/
        └── offlineQueue.js         # Offline queue utility
```

## 🧪 Testing

### Test on Physical Device (Recommended for GPS)
GPS features require a physical device with location services. Simulators/emulators may not provide accurate GPS data.

1. Install Expo Go on your device
2. Connect to same WiFi as development machine
3. Scan QR code from terminal
4. Grant location permissions when prompted
5. Test journey tracking and expense submission

### Test Offline Mode
1. Enable airplane mode on device
2. Submit an expense
3. Verify it's saved to offline queue
4. Disable airplane mode
5. Verify expense auto-syncs

## 🔐 Permissions

### iOS
- Location (When In Use)
- Camera
- Photo Library

### Android
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- CAMERA
- READ_EXTERNAL_STORAGE
- WRITE_EXTERNAL_STORAGE

## 📝 Environment Variables

- `API_BASE_URL`: Backend server URL (default: http://72.61.227.176:5000/api)
- `GOOGLE_MAPS_API_KEY`: Google Maps API key for reverse geocoding

## 🐛 Troubleshooting

### GPS Not Working
- Ensure location services are enabled on device
- Grant location permission to app
- Test on physical device (simulators may not work)

### Images Not Uploading
- Check network connection
- Verify API_BASE_URL is correct
- Check file size limits

### Offline Queue Not Syncing
- Verify network connection
- Check AsyncStorage permissions
- Review console logs for errors

## 📄 License

Private - FieldX Project

