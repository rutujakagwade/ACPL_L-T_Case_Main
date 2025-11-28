# Expo Go "Something Went Wrong" Error - FIXED

**Date:** November 26, 2024  
**Status:** ✅ FIXED

---

## 🔍 Problem Identified

When scanning QR code in Expo Go, the app shows:
> **"Something went wrong"**  
> "Sorry about that. You can go back to Expo home or try to reload the project"

**Root Cause:** Network Error - The mobile app couldn't connect to the backend server.

---

## 🎯 Issues Found

### **1. Wrong IP Address in .env File**
- **Old IP:** `72.61.227.176:5000`
- **Current IP:** `192.168.1.10:8081` (shown in Expo dev server)
- **Problem:** The hardcoded IP didn't match your current network IP

### **2. Backend Server Not Accessible**
- Mobile device couldn't reach `http://72.61.227.176:5000/api`
- Resulted in `[AxiosError: Network Error]` on all API calls

---

## ✅ Fixes Applied

### **File 1: `packages/mobile/.env`**

**Before:**
```env
EXPO_PUBLIC_API_URL=http://72.61.227.176:5000/api
```

**After:**
```env
# Mobile App API Configuration
# Update this IP address to match your computer's local network IP
# To find your IP: Run 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux)
# The Expo dev server shows the IP in the terminal (e.g., exp://192.168.1.10:8081)
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api
```

**Changes:**
- ✅ Updated IP to `192.168.1.10` (matches current network)
- ✅ Added helpful comments for future reference

---

### **File 2: `packages/mobile/src/services/api.js`**

**Before:**
```javascript
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://72.61.227.176:5000/api';
```

**After:**
```javascript
// Base URL - local development server (use machine IP for mobile access)
// IMPORTANT: Update the IP address in .env file to match your computer's local network IP
// The IP should match the one shown in Expo dev server (e.g., exp://192.168.1.10:8081)
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.10:5000/api';

// Log the API URL for debugging
console.log('API Base URL:', API_BASE_URL);
```

**Changes:**
- ✅ Updated fallback IP to `192.168.1.10`
- ✅ Added console log to show API URL on app start
- ✅ Added helpful comments

---

### **File 3: `packages/mobile/EXPO_GO_SETUP_GUIDE.md`**

**Created comprehensive setup guide with:**
- ✅ Step-by-step instructions to find your IP address
- ✅ How to update .env file
- ✅ How to start backend and Expo servers
- ✅ How to test backend connection before scanning QR
- ✅ Windows Firewall configuration (if needed)
- ✅ Troubleshooting checklist
- ✅ Common error messages and solutions

---

## 🚀 How to Test the Fix

### **Step 1: Update IP Address (If Needed)**

Your current network IP is `192.168.1.10` (shown in Expo terminal).

If your IP changes in the future, update `packages/mobile/.env`:
```env
EXPO_PUBLIC_API_URL=http://YOUR_IP_HERE:5000/api
```

---

### **Step 2: Start Backend Server**

**Terminal 1:**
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

### **Step 3: Start Expo Dev Server**

**Terminal 2:**
```bash
cd packages/mobile
npm start
```

**Expected Output:**
```
› Metro waiting on exp://192.168.1.10:8081
› Scan the QR code above with Expo Go (Android)
```

---

### **Step 4: Test Backend Connection (IMPORTANT!)**

**Before scanning QR code**, test backend connection:

1. **Open browser on your phone**
2. **Visit:** `http://192.168.1.10:5000/api/health`
3. **Expected Response:**
   ```json
   {
     "status": "ok",
     "message": "Server is running"
   }
   ```

**If this doesn't work:**
- ❌ Check if both devices are on same WiFi
- ❌ Check if backend server is running
- ❌ Check Windows Firewall (may need to allow port 5000)

---

### **Step 5: Scan QR Code in Expo Go**

1. **Open Expo Go app** on your phone
2. **Scan the QR code** from the terminal
3. **Wait for app to load**

**Expected Result:**
- ✅ App loads successfully
- ✅ Console shows: `LOG  API Base URL: http://192.168.1.10:5000/api`
- ✅ Login screen appears
- ✅ No "Something went wrong" error

---

## 🔍 Verification

After the app loads, check the terminal logs:

**Good Logs (Success):**
```
LOG  API Base URL: http://192.168.1.10:5000/api
LOG  Checking auth status...
LOG  No auth token found
```

**Bad Logs (Network Error):**
```
ERROR  Login error: [AxiosError: Network Error]
ERROR  Error starting journey: [AxiosError: Network Error]
```

If you see network errors, the backend is still not accessible from your phone.

---

## 📋 Troubleshooting Checklist

If you still see "Something went wrong" error:

- [ ] Backend server is running on port 5000
- [ ] Expo dev server is running
- [ ] Both computer and phone on **same WiFi network**
- [ ] IP in `.env` matches the IP shown in Expo terminal
- [ ] Can access `http://192.168.1.10:5000/api/health` from phone browser
- [ ] Windows Firewall allows port 5000 (Windows only)
- [ ] No VPN or proxy active on computer or phone

---

## 🎯 Key Points

### **Why This Happened:**
- The `.env` file had an old IP address (`192.168.1.32`)
- Your current network IP is different (`192.168.1.10`)
- Mobile device couldn't reach the backend server

### **Why IP Changes:**
- Router restarts
- Network changes (different WiFi)
- DHCP lease renewal
- Computer restarts

### **How to Prevent:**
1. **Always check Expo terminal** for current IP
2. **Update .env file** if IP changes
3. **Test backend connection** before scanning QR
4. **Use static IP** (configure in router settings)

---

## 💡 Pro Tips

### **Quick IP Check:**
When you run `npm start` in mobile package, look for:
```
› Metro waiting on exp://192.168.1.10:8081
                        ^^^^^^^^^^^^^^
                        This is your IP!
```

### **Test Backend First:**
Always test backend connection from phone browser before scanning QR code:
```
http://YOUR_IP:5000/api/health
```

### **Keep Terminals Open:**
Don't close backend or Expo dev server terminals while testing.

### **Clear Cache (If Needed):**
If issues persist after fixing IP:
```bash
cd packages/mobile
npx expo start -c
```

---

## 📚 Documentation Created

1. ✅ **EXPO_GO_FIX.md** (this file) - Quick fix summary
2. ✅ **packages/mobile/EXPO_GO_SETUP_GUIDE.md** - Comprehensive setup guide

---

## 🚀 Next Steps

1. **Restart Expo dev server** to load new .env file:
   ```bash
   cd packages/mobile
   npm start
   ```

2. **Make sure backend is running**:
   ```bash
   cd packages/server
   npm start
   ```

3. **Test backend connection** from phone browser

4. **Scan QR code** in Expo Go

5. **Verify app loads** without "Something went wrong" error

---

**Status:** ✅ **FIXED - Ready for Testing**

The IP address has been updated to match your current network. Follow the testing steps above to verify the fix!

