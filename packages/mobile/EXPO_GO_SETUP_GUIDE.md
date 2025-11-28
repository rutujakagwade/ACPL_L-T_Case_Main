# Expo Go Setup Guide - Concur Mobile App

**Date:** November 26, 2024

---

## 🚨 Common Issues and Solutions

### **Issue 1: "Something went wrong" Error in Expo Go**

**Symptoms:**
- Expo Go shows "Something went wrong" error
- "Sorry about that. You can go back to Expo home or try to reload the project"

**Root Causes:**
1. ❌ **Network Error** - Backend server not accessible from mobile device
2. ❌ **Wrong IP Address** - API URL doesn't match your computer's IP
3. ❌ **Backend Server Not Running** - Server is not started on port 5000
4. ❌ **Firewall Blocking** - Windows Firewall blocking port 5000

---

## ✅ Step-by-Step Fix

### **Step 1: Find Your Computer's IP Address**

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (WiFi or Ethernet)
Example: `192.168.1.10`

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" address under your active network interface
Example: `192.168.1.10`

**Quick Check:**
When you run `npm start` in the mobile package, Expo shows the IP in the terminal:
```
› Metro waiting on exp://192.168.1.10:8081
```
The IP before `:8081` is your computer's IP!

---

### **Step 2: Update API URL in .env File**

**File:** `packages/mobile/.env`

Update the IP address to match your computer's IP:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api
```

Replace `192.168.1.10` with YOUR computer's actual IP address.

---

### **Step 3: Start Backend Server**

**Open a new terminal** and navigate to the server directory:

```bash
cd packages/server
npm start
```

**Expected Output:**
```
Server running on port 5000
MongoDB connected successfully
```

**Important:** Keep this terminal running!

---

### **Step 4: Start Expo Dev Server**

**In another terminal**, navigate to mobile directory:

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

### **Step 5: Test Backend Connection**

**Before scanning QR code**, test if your mobile device can reach the backend:

1. **Find your mobile device's IP** (in phone settings)
2. **Make sure both devices are on the same WiFi network**
3. **Open browser on your phone** and visit:
   ```
   http://192.168.1.10:5000/api/health
   ```
   (Replace with your computer's IP)

**Expected Response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

If this doesn't work, check:
- ✅ Both devices on same WiFi
- ✅ Backend server is running
- ✅ Windows Firewall allows port 5000

---

### **Step 6: Configure Windows Firewall (If Needed)**

If your phone can't reach the backend, you may need to allow port 5000:

**Windows:**
1. Open "Windows Defender Firewall with Advanced Security"
2. Click "Inbound Rules" → "New Rule"
3. Select "Port" → Next
4. Select "TCP" → Specific local ports: `5000` → Next
5. Select "Allow the connection" → Next
6. Check all profiles (Domain, Private, Public) → Next
7. Name: "Node.js Backend Server" → Finish

---

### **Step 7: Scan QR Code in Expo Go**

1. **Open Expo Go app** on your phone
2. **Scan the QR code** shown in the terminal
3. **Wait for the app to load**

**Expected Result:**
- ✅ App loads successfully
- ✅ Login screen appears
- ✅ No "Something went wrong" error

---

## 🔍 Debugging Network Errors

### **Check API URL in App**

When the app loads, check the terminal logs:

```
LOG  API Base URL: http://192.168.1.10:5000/api
```

This should match your computer's IP address.

### **Check Network Requests**

If you see errors like:
```
ERROR  Login error: [AxiosError: Network Error]
ERROR  Error starting journey: [AxiosError: Network Error]
```

This means:
- ❌ Backend server is not accessible from your phone
- ❌ Wrong IP address in .env file
- ❌ Firewall is blocking the connection

---

## 📱 Device Requirements

### **Same WiFi Network**
- ✅ Computer and phone MUST be on the same WiFi network
- ❌ Phone on mobile data won't work
- ❌ Computer on Ethernet, phone on WiFi may not work (depends on router)

### **Expo Go Version**
- ✅ Install Expo Go from Play Store (Android) or App Store (iOS)
- ✅ Keep Expo Go updated to latest version

---

## 🎯 Quick Troubleshooting Checklist

Before scanning QR code, verify:

- [ ] Backend server is running (`cd packages/server && npm start`)
- [ ] Expo dev server is running (`cd packages/mobile && npm start`)
- [ ] Both computer and phone on same WiFi network
- [ ] IP address in `.env` matches computer's IP
- [ ] Can access `http://YOUR_IP:5000/api/health` from phone browser
- [ ] Windows Firewall allows port 5000 (if on Windows)
- [ ] No VPN or proxy interfering with local network

---

## 🚀 Alternative: Use Tunnel Mode

If local network doesn't work, you can use Expo's tunnel mode:

```bash
cd packages/mobile
npx expo start --tunnel
```

**Note:** Tunnel mode is slower but works across different networks.

---

## 📝 Common Error Messages

### **"Network Error"**
- **Cause:** Backend server not accessible
- **Fix:** Check IP address, firewall, and same WiFi network

### **"Request failed with status code 401"**
- **Cause:** Invalid credentials or expired token
- **Fix:** Try logging in again with correct credentials

### **"Request failed with status code 500"**
- **Cause:** Backend server error
- **Fix:** Check backend server logs for errors

### **"Location request timed out"**
- **Cause:** GPS/location permissions not granted
- **Fix:** Grant location permissions in phone settings

---

## 💡 Pro Tips

1. **Keep terminals open** - Don't close backend or Expo dev server terminals
2. **Check IP changes** - If you restart your router, your IP may change
3. **Use static IP** - Configure your router to assign a static IP to your computer
4. **Test backend first** - Always test backend connection before scanning QR code
5. **Clear Expo cache** - If issues persist, run `npx expo start -c` to clear cache

---

## 📞 Still Having Issues?

If you're still seeing "Something went wrong" error:

1. **Check Expo dev server logs** - Look for error messages in the terminal
2. **Check backend server logs** - Look for connection attempts and errors
3. **Restart everything**:
   - Stop backend server (Ctrl+C)
   - Stop Expo dev server (Ctrl+C)
   - Start backend server again
   - Start Expo dev server again
   - Scan QR code again

---

**Status:** ✅ Ready for Testing

Follow these steps carefully and your Expo Go app should work perfectly!

