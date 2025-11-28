# DEBUG.md - FieldX Debugging & Troubleshooting Guide

## 📋 Table of Contents
1. [Common Issues & Solutions](#common-issues--solutions)
2. [Backend Debugging](#backend-debugging)
3. [Frontend Debugging](#frontend-debugging)
4. [Mobile App Debugging](#mobile-app-debugging)
5. [Database Issues](#database-issues)
6. [API Integration Problems](#api-integration-problems)
7. [Deployment Issues](#deployment-issues)
8. [Performance Optimization](#performance-optimization)
9. [Testing Strategies](#testing-strategies)
10. [Error Codes Reference](#error-codes-reference)

---

## 🔧 Common Issues & Solutions

### **Issue 1: MongoDB Connection Failed**

**Symptoms:**
```
MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

**A. Check if MongoDB is running:**
```bash
# Linux/Mac
sudo systemctl status mongod

# Windows
net start MongoDB

# Check process
ps aux | grep mongod
```

**B. Verify connection string:**
```javascript
// .env file
MONGODB_URI=mongodb://localhost:27017/fieldx

// For Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fieldx
```

**C. Check MongoDB logs:**
```bash
# Linux
tail -f /var/log/mongodb/mongod.log

# Mac
tail -f /usr/local/var/log/mongodb/mongo.log
```

**D. Test connection manually:**
```bash
mongosh "mongodb://localhost:27017/fieldx"
```

**E. Firewall issues (VPS):**
```bash
sudo ufw allow 27017/tcp
sudo ufw reload
```

---

### **Issue 2: CORS Error in Browser**

**Symptoms:**
```
Access to XMLHttpRequest at 'http://72.61.227.176:5000/api/...' 
from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solutions:**

**A. Add CORS middleware (server):**
```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:19006', // Expo web
    'exp://192.168.1.100:19000' // Expo mobile
  ],
  credentials: true
}));
```

**B. Check environment variables:**
```bash
# web-admin/.env
VITE_API_URL=http://72.61.227.176:5000/api

# mobile-user/.env
EXPO_PUBLIC_API_URL=http://YOUR_IP:5000/api
```

**C. Verify API calls:**
```javascript
// Make sure you're using the env variable
const API_URL = import.meta.env.VITE_API_URL; // Vite
const API_URL = process.env.EXPO_PUBLIC_API_URL; // Expo
```

---

### **Issue 3: JWT Token Expired**

**Symptoms:**
```
401 Unauthorized: Invalid or expired token
```

**Solutions:**

**A. Implement token refresh logic:**
```javascript
// Frontend API interceptor
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post('/auth/refresh', { refreshToken });
        
        localStorage.setItem('token', data.token);
        originalRequest.headers['Authorization'] = `Bearer ${data.token}`;
        
        return axios(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
```

**B. Check token expiry on server:**
```javascript
const jwt = require('jsonwebtoken');

try {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log('Token expires:', new Date(decoded.exp * 1000));
} catch (error) {
  console.error('Token verification failed:', error.message);
}
```

**C. Increase token expiry (testing only):**
```javascript
// .env
JWT_EXPIRE=7d  // For development testing
```

---

### **Issue 4: File Upload Fails**

**Symptoms:**
```
Error: File too large
Error: Cloudinary upload failed
```

**Solutions:**

**A. Check file size limits:**
```javascript
// Server
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Client - check before upload
if (file.size > 10 * 1024 * 1024) {
  alert('File too large. Maximum size is 10MB');
  return;
}
```

**B. Verify Cloudinary credentials:**
```javascript
// Test Cloudinary connection
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Test upload
cloudinary.uploader.upload('test.jpg', (error, result) => {
  if (error) console.error('Cloudinary error:', error);
  else console.log('Upload successful:', result.url);
});
```

**C. Compress images before upload (mobile):**
```javascript
import * as ImageManipulator from 'expo-image-manipulator';

const compressImage = async (uri) => {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1200 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );
    return manipResult.uri;
  } catch (error) {
    console.error('Compression failed:', error);
    return uri; // Return original if compression fails
  }
};
```

**D. Handle multipart form data:**
```javascript
// Server - ensure Content-Type is multipart/form-data
app.post('/api/uploads', upload.single('file'), async (req, res) => {
  console.log('File received:', req.file);
  
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided' });
  }
  
  // Upload logic...
});
```

---

### **Issue 5: GPS Not Working on Android**

**Symptoms:**
```
Location permissions denied
GPS coordinates always 0,0
```

**Solutions:**

**A. Check AndroidManifest.xml:**
```xml
<manifest>
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  
  <!-- For background location (if needed) -->
  <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
</manifest>
```

**B. Request permissions properly:**
```javascript
import * as Location from 'expo-location';

const requestLocationPermission = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  
  if (status !== 'granted') {
    Alert.alert(
      'Permission Required',
      'Please enable location permissions in Settings',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
    return false;
  }
  
  return true;
};
```

**C. Check if location services are enabled:**
```javascript
const isEnabled = await Location.hasServicesEnabledAsync();

if (!isEnabled) {
  Alert.alert(
    'GPS Disabled',
    'Please enable GPS/Location Services in device settings'
  );
  return;
}
```

**D. Test on physical device:**
- GPS often doesn't work properly on emulators
- Use real Android device for testing
- Enable "High accuracy" mode in device settings

**E. Debug GPS coordinates:**
```javascript
const getLocation = async () => {
  try {
    console.log('Requesting location...');
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeout: 10000,
      maximumAge: 1000
    });
    
    console.log('Location received:', {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: new Date(location.timestamp).toISOString()
    });
    
    return location;
  } catch (error) {
    console.error('GPS error:', error.message);
    return null;
  }
};
```

---

### **Issue 6: Google Maps API Errors**

**Symptoms:**
```
REQUEST_DENIED
OVER_QUERY_LIMIT
ZERO_RESULTS
```

**Solutions:**

**A. Verify API key:**
```javascript
// Test API key
const testMapsAPI = async () => {
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=18.5204,73.8567&destinations=18.5642,73.7769&key=${process.env.GOOGLE_MAPS_API_KEY}`;
  
  const response = await axios.get(url);
  console.log('API Response:', response.data);
};
```

**B. Enable required APIs in Google Cloud Console:**
- Distance Matrix API ✅
- Geocoding API ✅
- Maps JavaScript API ✅ (for web maps)

**C. Check API restrictions:**
```
Google Cloud Console → APIs & Services → Credentials
- Check API key restrictions
- Add your server IP to allowed IPs
- Enable required APIs
```

**D. Handle rate limits:**
```javascript
const calculateDistanceWithRetry = async (origin, destination, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/distancematrix/json',
        {
          params: {
            origins: `${origin.lat},${origin.lng}`,
            destinations: `${destination.lat},${destination.lng}`,
            key: process.env.GOOGLE_MAPS_API_KEY
          }
        }
      );
      
      if (response.data.status === 'OK') {
        return response.data.rows[0].elements[0].distance.value / 1000;
      }
      
      if (response.data.status === 'OVER_QUERY_LIMIT') {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
        continue;
      }
      
      throw new Error(response.data.status);
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};
```

---

### **Issue 7: Expo Build Errors**

**Symptoms:**
```
Build failed
Unable to resolve module
```

**Solutions:**

**A. Clear cache and rebuild:**
```bash
cd packages/mobile-user
rm -rf node_modules
npm install
npx expo start -c  # Start with cache clear
```

**B. Check app.json configuration:**
```json
{
  "expo": {
    "name": "FieldX",
    "slug": "fieldx-mobile",
    "version": "1.0.0",
    "android": {
      "package": "com.fieldx.mobile",
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

**C. Fix module resolution:**
```bash
# If module not found
npm install <missing-module>

# Verify package.json has all dependencies
npm install
```

**D. Check Expo SDK compatibility:**
```bash
# Check Expo version
npx expo --version

# Upgrade if needed
npx expo upgrade
```

---

## 🖥️ Backend Debugging

### **Enable Debug Logging**

```javascript
// server.js
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    next();
  });
}
```

### **Test Endpoints with cURL**

```bash
# Login
curl -X POST http://72.61.227.176:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fieldx.com","password":"Admin@123"}'

# Get expenses (with token)
curl -X GET http://72.61.227.176:5000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Upload file
curl -X POST http://72.61.227.176:5000/api/uploads \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@/path/to/image.jpg"
```

### **MongoDB Query Debugging**

```javascript
// Enable Mongoose debug mode
mongoose.set('debug', true);

// This will log all MongoDB queries
```

### **Memory Leak Detection**

```bash
# Start server with --inspect flag
node --inspect src/server.js

# Open Chrome DevTools
# chrome://inspect

# Take heap snapshots to find memory leaks
```

---

## 🌐 Frontend Debugging

### **React DevTools**

```bash
# Install React DevTools browser extension
# Chrome: https://chrome.google.com/webstore/detail/react-developer-tools/...
# Firefox: https://addons.mozilla.org/en-US/firefox/addon/react-devtools/
```

### **Network Request Debugging**

```javascript
// Add request/response interceptors
axios.interceptors.request.use(
  (config) => {
    console.log('Request:', config.method, config.url, config.data);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    console.log('Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);
```

### **State Debugging**

```javascript
// Add to component
useEffect(() => {
  console.log('State updated:', {
    expenses,
    filters,
    isLoading
  });
}, [expenses, filters, isLoading]);
```

---

## 📱 Mobile App Debugging

### **Enable Remote Debugging**

```bash
# Start Expo with debugging
npx expo start --dev-client

# Open in browser
# Press 'd' to open developer menu on device
# Enable "Remote JS Debugging"
```

### **View Logs**

```bash
# Android logs
adb logcat *:S ReactNative:V ReactNativeJS:V

# Expo logs
npx expo start
# Then press 'j' to open debugger
```

### **Network Debugging (Mobile)**

```javascript
// Install reactotron
npm install --save-dev reactotron-react-native

// reactotron-config.js
import Reactotron from 'reactotron-react-native';

Reactotron
  .configure({ name: 'FieldX' })
  .useReactNative()
  .connect();

// Use in app
console.tron.log('Custom log');
Reactotron.display({
  name: 'API Call',
  value: { url, data },
  preview: 'API Request'
});
```

---

## 💾 Database Issues

### **View Collections**

```bash
mongosh

use fieldx

# List collections
show collections

# View users
db.users.find().pretty()

# Count documents
db.expenses.countDocuments()

# Find specific user
db.users.findOne({ email: "admin@fieldx.com" })
```

### **Fix Data Corruption**

```javascript
// Reset all pending expenses
db.expenses.updateMany(
  { status: { $exists: false } },
  { $set: { status: 'pending' } }
);

// Remove orphaned expenses (no user)
const validUserIds = db.users.find({}, { _id: 1 }).map(u => u._id);
db.expenses.deleteMany({ userId: { $nin: validUserIds } });
```

### **Backup & Restore**

```bash
# Backup
mongodump --db fieldx --out /path/to/backup

# Restore
mongorestore --db fieldx /path/to/backup/fieldx
```

---

## 🌍 API Integration Problems

### **Test Google Maps API**

```bash
curl "https://maps.googleapis.com/maps/api/distancematrix/json?origins=18.5204,73.8567&destinations=18.5642,73.7769&key=YOUR_API_KEY"
```

### **Test Cloudinary Upload**

```javascript
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.uploader.upload(
  'test-image.jpg',
  { folder: 'test' },
  (error, result) => {
    if (error) {
      console.error('Upload failed:', error);
    } else {
      console.log('Upload successful:', result.secure_url);
    }
  }
);
```

---

## 🚀 Deployment Issues

### **Docker Build Fails**

```bash
# Check Docker logs
docker logs fieldx_backend

# Rebuild without cache
docker-compose build --no-cache

# Check disk space
df -h
```

### **NGINX 502 Bad Gateway**

```bash
# Check backend status
docker ps
docker logs fieldx_backend

# Test backend directly
curl http://72.61.227.176:5000/health

# Check NGINX config
nginx -t

# Restart NGINX
docker-compose restart nginx
```

### **SSL Certificate Issues**

```bash
# Renew certificate
sudo certbot renew

# Test SSL
curl -I https://your-domain.com

# Check certificate expiry
openssl s_client -connect your-domain.com:443 -servername your-domain.com | openssl x509 -noout -dates
```

---

## ⚡ Performance Optimization

### **Slow API Responses**

**A. Add database indexes:**
```javascript
// In model definition
userSchema.index({ email: 1 });
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ status: 1 });
```

**B. Use pagination:**
```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 20;
const skip = (page - 1) * limit;

const expenses = await Expense.find(query)
  .limit(limit)
  .skip(skip)
  .sort({ date: -1 });
```

**C. Add caching (Redis):**
```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache expense list
const cacheKey = `expenses:${userId}:${page}`;
const cached = await client.get(cacheKey);

if (cached) {
  return JSON.parse(cached);
}

const expenses = await Expense.find(/* ... */);
await client.setex(cacheKey, 300, JSON.stringify(expenses)); // Cache for 5 min
```

### **Large File Upload Optimization**

```javascript
// Compress on server before Cloudinary
const sharp = require('sharp');

const buffer = await sharp(req.file.buffer)
  .resize(1200, null, { fit: 'inside' })
  .jpeg({ quality: 80 })
  .toBuffer();
```

---

## 🧪 Testing Strategies

### **Unit Tests (Jest)**

```javascript
// __tests__/utils/distanceCalculator.test.js
const { calculateVariance } = require('../utils/distanceCalculator');

describe('Distance Calculator', () => {
  test('calculates variance correctly', () => {
    expect(calculateVariance(100, 110)).toBe(10);
    expect(calculateVariance(50, 65)).toBe(30);
  });
});
```

### **API Tests (Supertest)**

```javascript
const request = require('supertest');
const app = require('../server');

describe('Auth API', () => {
  test('POST /api/auth/login', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Password123'
      });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });
});
```

---

## 📊 Error Codes Reference

| Code | Message | Solution |
|------|---------|----------|
| 1001 | Invalid credentials | Check email/password |
| 1002 | Token expired | Refresh token |
| 1003 | Permission denied | Check user role |
| 2001 | Employee not found | Verify employee ID |
| 2002 | Duplicate email | Use unique email |
| 3001 | GPS offline | Enable location services |
| 3002 | Invalid coordinates | Check lat/lng values |
| 4001 | File too large | Compress before upload |
| 4002 | Invalid file type | Use jpg/png/pdf only |
| 5001 | Month locked | Cannot approve closed month |
| 5002 | Insufficient balance | Add advance payment |
| 6001 | Google Maps API error | Check API key |
| 6002 | Cloudinary upload failed | Verify credentials |

---

## 🆘 Emergency Procedures

### **Server Crashed**

```bash
# Check logs
pm2 logs

# Restart
pm2 restart fieldx-backend

# Or with Docker
docker-compose restart backend
```

### **Database Corrupted**

```bash
# Restore from backup
mongorestore --db fieldx /path/to/latest/backup

# Repair database
mongod --repair
```

### **All Else Fails**

```bash
# Nuclear option: full restart
docker-compose down
docker-compose up -d --build

# Clear all data (CAUTION!)
docker-compose down -v  # This deletes volumes!
```

---

**For additional support, check README.md and INFO.md, or open a GitHub issue.**