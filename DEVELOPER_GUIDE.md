# FieldX - Developer Guide

**Version:** 1.0.0
**Last Updated:** 2025-11-24
**For:** Developers and Technical Contributors

**Project Status:** Production Ready v1.0.0 (95% complete - see `UNIMPLEMENTED_FEATURES.md`)

---

## 📋 Table of Contents

1. [Introduction](#introduction)
2. [Development Environment Setup](#development-environment-setup)
3. [Project Architecture](#project-architecture)
4. [Backend Development](#backend-development)
5. [Frontend Development](#frontend-development)
6. [Mobile Development](#mobile-development)
7. [Desktop Development](#desktop-development)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [Contributing](#contributing)
11. [Troubleshooting](#troubleshooting)

---

## 🎯 Introduction

### About FieldX

FieldX is a monorepo-based field agent expense and travel tracking system built with modern JavaScript technologies.

**Tech Stack:**
- **Backend:** Node.js 18+, Express.js 4.x, MongoDB 6.0+
- **Web Admin:** React 18.x, Vite, React Router 6.x
- **Mobile:** React Native 0.72.6, Expo ~49.0.15
- **Desktop:** Electron 28.x
- **DevOps:** Docker, NGINX, PM2

---

## 🛠️ Development Environment Setup

### Prerequisites

**Required Software:**
- Node.js 18+ (LTS recommended)
- npm 9+ or yarn 1.22+
- MongoDB 6.0+ (local or Atlas)
- Git 2.x+
- Code editor (VS Code recommended)

**Optional:**
- Docker Desktop (for containerized development)
- Android Studio (for mobile development)
- Expo Go app (for mobile testing)

---

### Initial Setup

**1. Clone Repository:**

```bash
git clone https://github.com/yourorg/fieldx.git
cd fieldx
```

**2. Install Dependencies:**

```bash
# Install all packages (monorepo)
npm install

# Or install individually
cd packages/server && npm install
cd ../web-admin && npm install
cd ../mobile && npm install
cd ../desktop-admin && npm install
```

**3. Configure Environment:**

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your values
nano .env
```

**Required Environment Variables:**

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fieldx
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
GOOGLE_MAPS_API_KEY=your_google_maps_key (optional)
CLOUDINARY_CLOUD_NAME=your_cloudinary_name (optional)
CLOUDINARY_API_KEY=your_cloudinary_key (optional)
CLOUDINARY_API_SECRET=your_cloudinary_secret (optional)
CORS_ORIGIN=*
DEFAULT_DISTANCE_RATE=8
```

**4. Start MongoDB:**

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud)
```

**5. Seed Database:**

```bash
cd packages/server
npm run seed
```

This creates default users:
- superadmin@fieldx.com / Superadmin@001
- admin@fieldx.com / Admin@001
- user@fieldx.com / User@001

---

### Running Development Servers

**Backend API:**

```bash
cd packages/server
npm run dev
# Runs on http://72.61.227.176:5000
```

**Web Admin:**

```bash
cd packages/web-admin
npm run dev
# Runs on http://localhost:5173
```

**Mobile App:**

```bash
cd packages/mobile
npm start
# Opens Expo DevTools
# Scan QR code with Expo Go app
```

**Desktop App:**

```bash
cd packages/desktop-admin

# First, build web admin
cd ../web-admin
npm run build

# Then run desktop app
cd ../desktop-admin
npm start
```

---

## 🏗️ Project Architecture

### Monorepo Structure

```
fieldx/
├── packages/
│   ├── server/           # Backend API
│   ├── web-admin/        # React Admin Panel
│   ├── mobile/           # React Native App
│   └── desktop-admin/    # Electron App
├── nginx/                # NGINX config
├── docs/                 # API documentation
├── .env.example          # Environment template
├── docker-compose.yml    # Docker orchestration
└── README.md
```

---

### Backend Architecture

**Layered Architecture:**

```
src/
├── config/           # Configuration (DB, Cloudinary)
├── controllers/      # Business logic
├── middleware/       # Auth, error handling, rate limiting
├── models/           # MongoDB schemas (Mongoose)
├── routes/           # API routes
├── services/         # External services (Cloudinary)
├── utils/            # Helpers (JWT, distance calculator)
└── server.js         # Entry point
```

**Request Flow:**
```
Client → Route → Middleware (Auth) → Controller → Model → Database
                                    ↓
                                 Response
```

---

### API Design

**RESTful Endpoints:**

```
POST   /api/auth/login              # Login
POST   /api/auth/refresh            # Refresh token
POST   /api/auth/logout             # Logout

GET    /api/employees               # List employees
POST   /api/employees               # Create employee
GET    /api/employees/:id           # Get employee
PUT    /api/employees/:id           # Update employee
DELETE /api/employees/:id           # Delete employee

GET    /api/journeys                # List journeys
POST   /api/journeys                # Create journey
GET    /api/journeys/:id            # Get journey
PUT    /api/journeys/:id/end        # End journey

GET    /api/expenses                # List expenses
POST   /api/expenses                # Create expense
GET    /api/expenses/:id            # Get expense
PUT    /api/expenses/:id/approve    # Approve expense
PUT    /api/expenses/:id/reject     # Reject expense

POST   /api/uploads                 # Upload file

GET    /api/advances                # List advances
POST   /api/advances                # Request advance
PUT    /api/advances/:id/approve    # Approve advance
PUT    /api/advances/:id/reject     # Reject advance

GET    /api/dashboard/stats         # Dashboard statistics
```

**Response Format:**

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Format:**

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (dev only)"
}
```

---

## 🔧 Backend Development

### Database Models

**Employee Model:**

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: String (user/admin/superadmin),
  department: String,
  designation: String,
  joiningDate: Date,
  balance: Number (default: 0),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

**Journey Model:**

```javascript
{
  employee: ObjectId (ref: Employee),
  startLocation: {
    type: Point,
    coordinates: [longitude, latitude]
  },
  endLocation: {
    type: Point,
    coordinates: [longitude, latitude]
  },
  startTime: Date,
  endTime: Date,
  systemDistance: Number,
  manualDistance: Number,
  status: String (ongoing/completed),
  createdAt: Date,
  updatedAt: Date
}
```

**Expense Model:**

```javascript
{
  employee: ObjectId (ref: Employee),
  journey: ObjectId (ref: Journey, optional),
  category: String (Food/Accessories/Other),
  amount: Number,
  description: String,
  files: [String] (Cloudinary URLs),
  status: String (pending/approved/rejected),
  approvedBy: ObjectId (ref: Employee, optional),
  approvedAt: Date (optional),
  rejectionReason: String (optional),
  approvalDistance: Number (optional),
  approvalDistanceType: String (system/manual/admin),
  createdAt: Date,
  updatedAt: Date
}
```

**Advance Model:**

```javascript
{
  employee: ObjectId (ref: Employee),
  amount: Number,
  reason: String,
  status: String (pending/approved/rejected),
  approvedBy: ObjectId (ref: Employee, optional),
  approvedAt: Date (optional),
  rejectionReason: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

**Audit Model:**

```javascript
{
  action: String,
  performedBy: ObjectId (ref: Employee),
  targetModel: String,
  targetId: ObjectId,
  details: Object,
  ipAddress: String,
  userAgent: String,
  timestamp: Date
}
```

---

### Authentication

**JWT-Based Authentication:**

```javascript
// Generate tokens
const accessToken = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '1d' }
);

const refreshToken = jwt.sign(
  { id: user._id },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: '7d' }
);
```

**Middleware:**

```javascript
// packages/server/src/middleware/auth.js
const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};
```

**Usage:**

```javascript
router.get('/protected', auth, (req, res) => {
  // req.user contains { id, role }
  res.json({ success: true, user: req.user });
});
```

---

### Distance Calculation

**Google Maps API + Haversine Fallback:**

```javascript
// packages/server/src/utils/distanceCalculator.js

async function calculateDistance(start, end, forceHaversine = false) {
  // Try Google Maps API first
  if (!forceHaversine && process.env.GOOGLE_MAPS_API_KEY) {
    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/distancematrix/json',
        {
          params: {
            origins: `${start.lat},${start.lng}`,
            destinations: `${end.lat},${end.lng}`,
            key: process.env.GOOGLE_MAPS_API_KEY
          }
        }
      );
      
      if (response.data.status === 'OK') {
        const distance = response.data.rows[0].elements[0].distance.value;
        return distance / 1000; // Convert to km
      }
    } catch (error) {
      console.warn('Google Maps API failed, using Haversine');
    }
  }
  
  // Fallback to Haversine formula
  return haversineDistance(start, end);
}

function haversineDistance(start, end) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(end.lat - start.lat);
  const dLon = toRad(end.lng - start.lng);
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(start.lat)) * Math.cos(toRad(end.lat)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
```

---

### File Upload

**Cloudinary Integration:**

```javascript
// packages/server/src/services/cloudinaryService.js

const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function uploadFile(file) {
  const result = await cloudinary.uploader.upload(file.path, {
    folder: 'fieldx',
    resource_type: 'auto'
  });
  
  return result.secure_url;
}
```

**Multer Middleware:**

```javascript
const multer = require('multer');
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});
```

---

## 🎨 Frontend Development

### Web Admin (React)

**Project Structure:**

```
src/
├── components/       # Reusable components
│   ├── ExpenseCard.jsx
│   ├── ExpenseModal.jsx
│   └── Navbar.jsx
├── context/          # React Context
│   └── AuthContext.jsx
├── pages/            # Page components
│   ├── Login.jsx
│   └── Approvals.jsx
├── services/         # API service
│   └── api.js
├── App.jsx           # Main app
└── main.jsx          # Entry point
```

**Auth Context:**

```javascript
// src/context/AuthContext.jsx
import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and set user
      verifyToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.data.accessToken);
    setUser(response.data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**API Service:**

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://72.61.227.176:5000/api'
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 📱 Mobile Development

### React Native + Expo

**Project Structure:**

```
src/
├── components/       # Reusable components
│   ├── FileUploader.jsx
│   └── GPSPrompt.jsx
├── hooks/            # Custom hooks
│   └── useLocation.js
├── screens/          # Screen components
│   ├── LoginScreen.jsx
│   ├── RegisterScreen.jsx
│   ├── JourneyScreen.jsx
│   ├── JourneyHistoryScreen.jsx
│   ├── JourneyDetailScreen.jsx
│   ├── ExpenseScreen.jsx
│   ├── ExpenseHistoryScreen.jsx
│   ├── ExpenseDetailScreen.jsx    # NEW: Detailed expense view
│   ├── ExpenseEditScreen.jsx      # NEW: Edit pending expenses
│   └── ProfileScreen.jsx
├── components/       # Reusable components
│   ├── FileUploader.jsx
│   └── GPSPrompt.jsx
└── services/         # Services
    └── api.js        # API client with auth, journey, expense endpoints
```

**Location Hook:**

```javascript
// src/hooks/useLocation.js
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission denied');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  return { location, error };
};
```

**Offline Queue:**

```javascript
// src/services/queueService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const QUEUE_KEY = 'expense_queue';

export const addToQueue = async (expense) => {
  const queue = await getQueue();
  queue.push(expense);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

export const syncQueue = async () => {
  const isConnected = await NetInfo.fetch().then(state => state.isConnected);
  if (!isConnected) return;

  const queue = await getQueue();
  for (const expense of queue) {
    try {
      await api.post('/expenses', expense);
      // Remove from queue on success
      await removeFromQueue(expense.id);
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
};
```

---

## 🖥️ Desktop Development

### Electron

**Main Process:**

```javascript
// electron.js
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load web admin build
  win.loadFile(path.join(__dirname, 'dist', 'index.html'));
}

app.whenReady().then(createWindow);
```

**Building Installer:**

```bash
cd packages/desktop-admin
npm run build
# Creates installer in dist/ folder
```

---

## 🧪 Testing

### Backend Tests

**Run All Tests:**

```bash
cd packages/server
npm test
```

**Run Specific Test:**

```bash
node scripts/testAuth.js
node scripts/testEmployees.js
node scripts/testJourneys.js
```

**Test Structure:**

```javascript
// scripts/testAuth.js
const axios = require('axios');

const API_URL = 'http://72.61.227.176:5000/api';

async function testLogin() {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@fieldx.com',
      password: 'Admin@001'
    });
    
    console.log('✅ Login successful');
    return response.data.accessToken;
  } catch (error) {
    console.error('❌ Login failed:', error.message);
  }
}

async function runTests() {
  console.log('Starting authentication tests...');
  await testLogin();
  // More tests...
}

runTests();
```

---

### Frontend Tests

**Manual Testing:**
- Follow RUN_TESTS.md for comprehensive test cases
- Test all user flows
- Test error handling
- Test offline mode (mobile)

---

## 🚀 Deployment

### Production Build

**Backend:**

```bash
cd packages/server
# No build needed (Node.js)
# Just ensure dependencies are installed
npm ci --only=production
```

**Web Admin:**

```bash
cd packages/web-admin
npm run build
# Creates dist/ folder
```

**Mobile:**

```bash
cd packages/mobile
eas build --platform android
# Or use expo build:android
```

**Desktop:**

```bash
cd packages/desktop-admin
npm run build
# Creates Windows installer
```

---

### Docker Deployment

**Docker Configuration:**

The project includes complete Docker setup with:
- **Dockerfile** (34 lines) - Node 18 Alpine base image
- **docker-compose.yml** (80 lines) - Multi-service orchestration

**Services:**
1. **MongoDB** (mongo:6.0)
   - Authentication enabled
   - Health checks configured
   - Data persistence with volumes
   - Port: 27017 (internal only)

2. **Backend** (custom build from Dockerfile)
   - Depends on MongoDB health
   - Environment variables configured
   - Health check: `curl -f http://72.61.227.176:5000/health`
   - Port: 5000 exposed
   - Restart policy: unless-stopped

3. **NGINX** (nginx:alpine)
   - Serves web-admin static files
   - Reverse proxy to backend API
   - Port: 80 exposed
   - Custom nginx.conf

**Build and Run:**

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs (all services)
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f mongodb
docker-compose logs -f nginx

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Rebuild and restart
docker-compose up -d --build
```

**Environment Variables:**

Create `.env` file in project root:
```env
# MongoDB
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=your_secure_password

# Backend
MONGODB_URI=mongodb://admin:your_secure_password@mongodb:27017/fieldx?authSource=admin
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
NODE_ENV=production
```

**Health Checks:**

All services have health checks configured:
- MongoDB: `mongosh --eval "db.adminCommand('ping')"`
- Backend: `curl -f http://72.61.227.176:5000/health || exit 1`
- NGINX: Built-in health check

**Volumes:**

Data persistence configured for:
- `mongodb_data` - MongoDB database files
- `backend_logs` - Application logs
- `./packages/web-admin/dist` - Web admin static files

**Access:**

After starting with `docker-compose up -d`:
- Web Admin: http://localhost
- Backend API: http://localhost/api
- Health Check: http://localhost/health

---

### VPS Deployment

**Follow DEPLOYMENT.md for complete guide.**

**Quick Steps:**
1. Set up Ubuntu 22.04 LTS VPS
2. Install Node.js, MongoDB, NGINX
3. Clone repository
4. Configure environment
5. Build web admin
6. Start backend with PM2
7. Configure NGINX
8. Set up SSL with Certbot

---

## 🤝 Contributing

### Code Style

**JavaScript:**
- Use ES6+ features
- Use async/await (not callbacks)
- Use const/let (not var)
- Use arrow functions
- Add JSDoc comments

**React:**
- Use functional components
- Use hooks (not class components)
- Use meaningful component names
- Extract reusable components

**Naming Conventions:**
- Files: camelCase.js or PascalCase.jsx
- Variables: camelCase
- Constants: UPPER_SNAKE_CASE
- Components: PascalCase
- Functions: camelCase

---

### Git Workflow

**Branches:**
- `main` - Production-ready code
- `develop` - Development branch
- `feature/feature-name` - Feature branches
- `bugfix/bug-name` - Bug fix branches

**Commit Messages:**
```
feat: Add expense bulk approval
fix: Fix GPS permission issue
docs: Update API documentation
test: Add journey tests
refactor: Refactor distance calculator
```

---

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service

**CORS Error:**
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Check CORS_ORIGIN in .env

**Module Not Found:**
```
Error: Cannot find module 'express'
```
**Solution:** Run `npm install`

**Port Already in Use:**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill process on port 5000 or change PORT in .env

---

## 📚 Additional Resources

**Documentation:**
- API Documentation: `docs/` folder
- User Guide: `USER_GUIDE.md`
- Admin Guide: `ADMIN_GUIDE.md`
- Deployment Guide: `DEPLOYMENT.md`

**External Resources:**
- Express.js: https://expressjs.com/
- React: https://react.dev/
- React Native: https://reactnative.dev/
- Expo: https://docs.expo.dev/
- Electron: https://www.electronjs.org/
- MongoDB: https://www.mongodb.com/docs/

---

**Happy Coding!** 🚀

---

**Document Version:** 1.0.0  
**Last Updated:** 2025-11-16

