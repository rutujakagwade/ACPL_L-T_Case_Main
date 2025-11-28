# Android Admin Setup Guide

**Quick setup guide for the FieldX Android Admin application**

---

## 📋 Prerequisites

Before you begin, ensure you have:

- ✅ Node.js 16+ installed
- ✅ npm or yarn package manager
- ✅ Expo CLI installed globally (`npm install -g expo-cli`)
- ✅ Android Studio (for emulator) OR physical Android device
- ✅ Backend server running at `packages/server`

---

## 🚀 Quick Start (5 Steps)

### Step 1: Install Dependencies

```bash
cd packages/android-admin
npm install
```

**Expected Output:**
```
added 1200+ packages in 2m
```

---

### Step 2: Configure API URL

Edit `src/services/api.js` and update the `API_BASE_URL`:

**For Android Emulator:**
```javascript
const API_BASE_URL = 'http://10.0.2.2:5000/api';
```

**For Physical Device (same WiFi network):**
```javascript
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:5000/api';
```

**To find your computer's IP:**
- Windows: `ipconfig` (look for IPv4 Address)
- Mac/Linux: `ifconfig` or `ip addr`

---

### Step 3: Start Backend Server

In a separate terminal:

```bash
cd packages/server
npm start
```

**Expected Output:**
```
Server running on port 5000
MongoDB connected successfully
```

---

### Step 4: Start Expo Development Server

```bash
cd packages/android-admin
npm start
```

**Expected Output:**
```
Metro waiting on exp://192.168.1.100:8081
› Press a │ open Android
› Press w │ open web
```

---

### Step 5: Run on Device/Emulator

**Option A: Android Emulator**
1. Open Android Studio
2. Start an Android Virtual Device (AVD)
3. Press `a` in the Expo terminal

**Option B: Physical Android Device**
1. Install Expo Go app from Play Store
2. Scan the QR code shown in terminal
3. App will load on your device

---

## 🔐 Test Credentials

### Admin User (Should Work ✅)
```
Email: admin@fieldx.com
Password: admin123
Role: admin
```

### SuperAdmin User (Should Work ✅)
```
Email: superadmin@fieldx.com
Password: superadmin123
Role: superadmin
```

### Regular User (Should Block ❌)
```
Email: user@fieldx.com
Password: user123
Role: user
Expected: "Access restricted to admin users"
```

---

## 🛠️ Troubleshooting

### Issue 1: "Network request failed"

**Cause:** Backend server not reachable

**Solution:**
1. Verify backend is running: `curl http://72.61.227.176:5000/api/health`
2. Check API_BASE_URL in `src/services/api.js`
3. For emulator, use `10.0.2.2` instead of `localhost`
4. For device, ensure same WiFi network

---

### Issue 2: "Unable to resolve module"

**Cause:** Dependencies not installed properly

**Solution:**
```bash
cd packages/android-admin
rm -rf node_modules
npm install
```

---

### Issue 3: "Expo Go app crashes"

**Cause:** Incompatible Expo SDK version

**Solution:**
1. Update Expo Go app from Play Store
2. Verify `expo` version in package.json is `~49.0.15`
3. Run `expo doctor` to check for issues

---

### Issue 4: "Access restricted to admin users"

**Cause:** Trying to login with regular user account

**Solution:**
- This is expected behavior! Only admin/superadmin can access
- Use admin credentials from "Test Credentials" section above

---

## 📱 Building for Production

### Build APK (Android)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build APK
eas build --platform android --profile preview
```

### Build AAB (Google Play)

```bash
eas build --platform android --profile production
```

---

## 🔧 Development Tips

### Hot Reload
- Shake device or press `Ctrl+M` (emulator) to open dev menu
- Enable "Fast Refresh" for instant updates

### Debug Menu
- Press `d` in Expo terminal to open debugger
- Use React Native Debugger for advanced debugging

### Clear Cache
```bash
expo start -c
```

---

## 📂 Project Structure

```
packages/android-admin/
├── App.js                      # Main entry point
├── app.json                    # Expo configuration
├── package.json                # Dependencies
├── src/
│   ├── context/
│   │   └── AuthContext.jsx     # Authentication state
│   ├── hooks/
│   │   ├── useUsers.js         # User management hook
│   │   ├── useExpenses.js      # Expense management hook
│   │   ├── useJourneys.js      # Journey management hook
│   │   ├── useDashboard.js     # Dashboard hook
│   │   ├── useReports.js       # Reports hook
│   │   ├── useSettings.js      # Settings hook
│   │   └── useAuditLogs.js     # Audit logs hook
│   ├── screens/
│   │   ├── LoginScreen.jsx     # Login with RBAC
│   │   ├── DashboardScreen.jsx # Dashboard
│   │   ├── UsersScreen.jsx     # User management
│   │   ├── ExpensesScreen.jsx  # Expense approval
│   │   └── ...                 # Other screens
│   ├── services/
│   │   └── api.js              # API client
│   └── constants/
│       ├── colors.js           # Color palette
│       └── config.js           # App configuration
```

---

## ✅ Next Steps

After setup is complete:

1. ✅ Follow `TESTING_GUIDE.md` for comprehensive testing
2. ✅ Test authentication with all user roles
3. ✅ Test all CRUD operations
4. ✅ Test on multiple devices
5. ✅ Review `README.md` for feature documentation

---

## 📞 Support

If you encounter issues:

1. Check `TESTING_GUIDE.md` for test procedures
2. Review `QUICK_START.md` for feature overview
3. Check `IMPLEMENTATION_STATUS.md` for known limitations
4. Review backend logs in `packages/server`

---

**Setup Complete!** 🎉

You're now ready to test the Android Admin application!

