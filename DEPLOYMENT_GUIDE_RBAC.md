# FieldX Deployment Guide with RBAC

## Overview
This guide covers deploying the FieldX application with the new Role-Based Access Control (RBAC) system.

**Last Updated:** 2025-11-24  
**RBAC Version:** 1.0.0

---

## Prerequisites

- Node.js 18+ installed
- MongoDB 6.0+ running
- Docker (optional, for containerized deployment)
- Git
- PM2 (for production process management)

---

## Deployment Options

### Option 1: Fresh Installation (Recommended)

#### Step 1: Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd fieldx

# Install dependencies
npm install

# Install server dependencies
cd packages/server
npm install
cd ../..

# Install web-admin dependencies
cd packages/web-admin
npm install
cd ../..
```

#### Step 2: Environment Configuration

Create `.env` file in `packages/server/`:

```env
# Server Configuration
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/fieldx

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production

# Cloudinary (for file uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Google Maps API
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# CORS
CORS_ORIGIN=http://localhost:3000,http://your-domain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Step 3: Create Initial Super Admin

**Method 1: Using Seed Script (Development/Testing)**

```bash
cd packages/server
node scripts/seed.js
```

This creates:
- Super Admin: superadmin@fieldx.com / Superadmin@001
- Admin 1: admin1@fieldx.com / Admin@001
- Admin 2: admin2@fieldx.com / Admin@002
- 3 test users

**⚠️ IMPORTANT:** Change these passwords immediately in production!

**Method 2: Manual Creation (Production)**

```bash
cd packages/server
node -e "
const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function createSuperAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const superAdmin = new User({
    name: 'System Administrator',
    email: 'admin@yourdomain.com',
    password: 'YourSecurePassword@123',
    employeeId: 'SA001',
    role: 'superadmin',
    isActive: true,
    advanceBalance: 0
  });
  
  await superAdmin.save();
  console.log('✅ Super Admin created successfully');
  console.log('Email:', superAdmin.email);
  console.log('⚠️  Change password after first login!');
  
  await mongoose.connection.close();
}

createSuperAdmin().catch(console.error);
"
```

#### Step 4: Build and Start

```bash
# Build web admin
cd packages/web-admin
npm run build

# Start server with PM2
cd ../server
pm2 start src/server.js --name fieldx-server

# Check status
pm2 status
pm2 logs fieldx-server
```

---

### Option 2: Docker Deployment

#### Step 1: Build Docker Image

```bash
# Build server image
docker build -t fieldx-server -f packages/server/Dockerfile .

# Or use docker-compose
docker-compose up -d
```

#### Step 2: Create Super Admin in Container

```bash
# Access container
docker exec -it fieldx-server sh

# Run seed script
node scripts/seed.js

# Or create manually
node -e "/* same script as above */"

# Exit container
exit
```

---

### Option 3: Upgrading Existing Installation

If you're upgrading from a version without RBAC:

#### Step 1: Backup Database

```bash
mongodump --db fieldx --out ./backup-$(date +%Y%m%d)
```

#### Step 2: Update Code

```bash
git pull origin main
npm install
cd packages/server && npm install
```

#### Step 3: Database Migration

Create migration script `packages/server/scripts/migrateToRBAC.js`:

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('🔄 Starting RBAC migration...\n');

  // Find all existing admins
  const admins = await User.find({ role: 'admin' });
  
  if (admins.length === 0) {
    console.log('⚠️  No admins found. Creating default super admin...');
    const superAdmin = new User({
      name: 'System Administrator',
      email: 'superadmin@fieldx.com',
      password: 'Superadmin@001',
      employeeId: 'SA001',
      role: 'superadmin',
      isActive: true
    });
    await superAdmin.save();
    console.log('✅ Super Admin created');
  } else {
    // Promote first admin to superadmin
    const firstAdmin = admins[0];
    firstAdmin.role = 'superadmin';
    await firstAdmin.save();
    console.log(`✅ Promoted ${firstAdmin.email} to Super Admin`);
    
    // Assign all users to first admin
    const users = await User.find({ role: 'user' });
    for (const user of users) {
      user.assignedTo = firstAdmin._id;
      await user.save();
    }
    console.log(`✅ Assigned ${users.length} users to ${firstAdmin.email}`);
  }

  console.log('\n🎉 Migration complete!');
  await mongoose.connection.close();
}

migrate().catch(console.error);
```

Run migration:

```bash
cd packages/server
node scripts/migrateToRBAC.js
```

#### Step 4: Restart Services

```bash
pm2 restart fieldx-server
```

---

## Post-Deployment Checklist

### Security

- [ ] Changed all default passwords
- [ ] Updated JWT secrets in .env
- [ ] Configured CORS_ORIGIN for your domain
- [ ] Enabled HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Configured rate limiting
- [ ] Reviewed and secured MongoDB access

### RBAC Setup

- [ ] Super Admin account created and tested
- [ ] Created admin accounts for managers
- [ ] Assigned users to appropriate admins
- [ ] Tested role-based access restrictions
- [ ] Verified auto-assignment works for new users

### Testing

- [ ] Run RBAC test suite (see RBAC_TESTING_PLAN.md)
- [ ] Test Super Admin can access everything
- [ ] Test Admin can only see assigned users
- [ ] Test Users can only see own data
- [ ] Test registration is restricted
- [ ] Test approval workflows with RBAC

### Monitoring

- [ ] Set up PM2 monitoring
- [ ] Configure log rotation
- [ ] Set up error alerting
- [ ] Monitor database performance
- [ ] Track API response times

---

## Troubleshooting

### Issue: Cannot login after deployment

**Solution:**
```bash
# Check if user exists
cd packages/server
node -e "
const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function checkUser() {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email: 'your-email@example.com' });
  console.log(user);
  await mongoose.connection.close();
}
checkUser();
"
```

### Issue: "Super Admin access required" error

**Cause:** User role is not 'superadmin'

**Solution:**
```bash
# Update user role
node -e "
const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function fixRole() {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email: 'your-email@example.com' });
  user.role = 'superadmin';
  await user.save();
  console.log('✅ Role updated to superadmin');
  await mongoose.connection.close();
}
fixRole();
"
```

### Issue: Admin cannot see any users

**Cause:** Users not assigned to admin

**Solution:** Super Admin must assign users to the admin through the employee management interface or:

```bash
node -e "
const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function assignUsers() {
  await mongoose.connect(process.env.MONGODB_URI);
  const admin = await User.findOne({ email: 'admin@example.com' });
  await User.updateMany(
    { role: 'user', assignedTo: null },
    { assignedTo: admin._id }
  );
  console.log('✅ Users assigned');
  await mongoose.connection.close();
}
assignUsers();
"
```

---

## Rollback Procedure

If you need to rollback:

```bash
# Stop services
pm2 stop fieldx-server

# Restore database
mongorestore --db fieldx ./backup-YYYYMMDD/fieldx

# Checkout previous version
git checkout <previous-commit>
npm install
cd packages/server && npm install

# Restart
pm2 restart fieldx-server
```

---

## Support

For issues or questions:
1. Check RBAC_TESTING_PLAN.md for test cases
2. Review RBAC_IMPLEMENTATION_SUMMARY.md for implementation details
3. Check server logs: `pm2 logs fieldx-server`
4. Review MongoDB logs

---

**Deployment Status:** Production Ready ✅  
**RBAC Backend:** Complete ✅  
**RBAC Frontend:** Pending Updates ⏳

