# Quick Start Guide - Android Admin

## Prerequisites

- Node.js 16+ installed
- Expo CLI installed globally: `npm install -g expo-cli`
- Android Studio (for emulator) or physical Android device
- Backend server running

## Step 1: Install Dependencies

```bash
cd packages/android-admin
npm install
```

## Step 2: Configure API URL

Edit `src/services/api.js` and update the API base URL:

```javascript
const API_BASE_URL = 'http://YOUR_SERVER_IP:5000/api';
```

**Important**: 
- For Android emulator: Use `http://10.0.2.2:5000/api`
- For physical device: Use your computer's local IP (e.g., `http://192.168.1.100:5000/api`)
- For production: Use your production server URL

## Step 3: Add Placeholder Assets (Optional)

Create placeholder images or copy from `packages/mobile/assets/`:

```bash
# Create assets directory
mkdir -p assets

# Copy from mobile app (if available)
cp ../mobile/assets/icon.png assets/
cp ../mobile/assets/splash.png assets/
cp ../mobile/assets/adaptive-icon.png assets/
```

Or create simple placeholder images:
- `assets/icon.png` - 1024x1024 app icon
- `assets/splash.png` - 1284x2778 splash screen
- `assets/adaptive-icon.png` - 1024x1024 adaptive icon

## Step 4: Start Development Server

```bash
npm start
```

This will open Expo Dev Tools in your browser.

## Step 5: Run on Device/Emulator

### Option A: Physical Android Device

1. Install "Expo Go" app from Google Play Store
2. Scan the QR code from Expo Dev Tools
3. App will load on your device

### Option B: Android Emulator

1. Start Android emulator from Android Studio
2. Press `a` in the terminal to open on Android emulator

## Step 6: Test Authentication

### Test Case 1: Admin Login (Should Work)
- Email: `admin@fieldx.com` (or your admin user)
- Password: Your admin password
- **Expected**: Login successful, navigate to Dashboard

### Test Case 2: User Login (Should Block)
- Email: User with `role === 'user'`
- Password: User password
- **Expected**: Error message "Access restricted to admin users"

### Test Case 3: SuperAdmin Login (Should Work)
- Email: `superadmin@fieldx.com` (or your superadmin user)
- Password: Your superadmin password
- **Expected**: Login successful, navigate to Dashboard

## Step 7: Test Features

1. **Dashboard**: View KPIs and statistics
2. **Users**: List, create, edit, delete users
3. **Expenses**: View pending expenses, approve/reject
4. **Journeys**: View pending journeys, approve/reject
5. **Balances**: View and update user balances
6. **Reports**: Generate Excel/CSV reports
7. **Settings**: Update rate per KM and cost per machine visit
8. **Audit Logs**: View system audit trail

## Building for Production

### Preview Build (APK for testing)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build APK
eas build --profile preview --platform android
```

### Production Build (AAB for Play Store)

```bash
eas build --profile production --platform android
```

## Troubleshooting

### Issue: "Network request failed"

**Solution**: Check API URL configuration in `src/services/api.js`

### Issue: "Unable to resolve module"

**Solution**: Clear cache and reinstall:
```bash
rm -rf node_modules
npm install
expo start --clear
```

### Issue: "Expo Go app crashes"

**Solution**: Check console for errors, ensure backend is running

### Issue: "Login fails with 401"

**Solution**: Verify backend is running and credentials are correct

### Issue: "Role blocking not working"

**Solution**: Check user role in database, ensure it's exactly 'admin' or 'superadmin'

## Development Tips

1. **Hot Reload**: Shake device or press `Ctrl+M` (Android) to open dev menu
2. **Debug**: Use React Native Debugger or Chrome DevTools
3. **Logs**: Check terminal for console.log output
4. **Network**: Use React Native Debugger to inspect API calls

## Next Steps

1. ✅ Complete Phase 2: Test authentication thoroughly
2. ⏳ Complete Phase 3: Enhance screens with better UX
3. ⏳ Complete Phase 4: Add custom hooks and state management
4. ⏳ Complete Phase 5: Comprehensive testing
5. ⏳ Complete Phase 6: Update all documentation

## Support

For issues or questions:
1. Check `IMPLEMENTATION_STATUS.md` for current progress
2. Review `README.md` for architecture details
3. Check backend logs for API errors
4. Review `packages/web-admin` for reference implementation

---

**Version**: 2.0.0  
**Last Updated**: November 25, 2024

