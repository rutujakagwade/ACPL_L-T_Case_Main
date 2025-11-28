# FieldX VPS Deployment Guide

**VPS IP:** 72.61.227.176  
**Deployment Method:** PM2 + NGINX  
**Date:** November 26, 2024

---

## 📋 Pre-Deployment Checklist

### ✅ Files Verified and Updated

1. **Environment Configuration**
   - ✅ `.env.production` - Created with VPS-specific settings
   - ✅ All API URLs updated to `http://72.61.227.176:5000/api`

2. **PM2 Configuration**
   - ✅ `deployment-files/ecosystem.config.js` - Updated for VPS deployment
   - ✅ Working directory set to `/root/fieldx-deploy`
   - ✅ 2 cluster instances configured

3. **NGINX Configuration**
   - ✅ `nginx/nginx.prod.conf` - Production NGINX config created
   - ✅ Reverse proxy configured for backend API
   - ✅ Static file serving configured for web-admin

4. **Application Files**
   - ✅ `packages/web-admin/.env` - VPS IP configured
   - ✅ `packages/mobile/.env` - VPS IP configured
   - ✅ `packages/android-admin/.env` - VPS IP configured
   - ✅ `packages/server/.env` - Development config (will use .env.production on VPS)

---

## 🚀 Step-by-Step Deployment Instructions

### **Step 1: Connect to VPS**

```bash
ssh root@72.61.227.176
```

---

### **Step 2: Install Required Software**

```bash
# Update system packages
apt update && apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2 globally
npm install -g pm2

# Install NGINX
apt install -y nginx

# Install Git (if not already installed)
apt install -y git

# Verify installations
node --version    # Should show v18.x.x
npm --version     # Should show 9.x.x or higher
pm2 --version     # Should show 5.x.x
nginx -v          # Should show nginx version
```

---

### **Step 3: Create Project Directory**

```bash
# Create deployment directory
mkdir -p /root/fieldx-deploy
cd /root/fieldx-deploy

# Create necessary subdirectories
mkdir -p logs uploads backups
```

---

### **Step 4: Upload Project Files to VPS**

**Option A: Using SCP from your local machine**

```bash
# From your local machine (Windows PowerShell)
# Navigate to your project directory
cd "C:\Users\Lenovo\Desktop\Project-1 - V2 (New)"

# Upload entire project to VPS
scp -r * root@72.61.227.176:/root/fieldx-deploy/
```

**Option B: Using Git (if you have a repository)**

```bash
# On VPS
cd /root/fieldx-deploy
git clone <your-repository-url> .
```

**Option C: Using WinSCP or FileZilla**
- Connect to 72.61.227.176 with root credentials
- Upload all project files to `/root/fieldx-deploy/`

---

### **Step 5: Install Dependencies**

```bash
cd /root/fieldx-deploy

# Install server dependencies
cd packages/server
npm install --production
cd ../..

# Install web-admin dependencies and build
cd packages/web-admin
npm install
npm run build
cd ../..
```

---

### **Step 6: Configure Environment Variables**

```bash
# Copy production environment file
cp .env.production packages/server/.env

# IMPORTANT: Edit JWT secrets for security
nano packages/server/.env
```

**Change these values to secure random strings:**
```env
JWT_SECRET=<generate-a-secure-random-32-character-string>
JWT_REFRESH_SECRET=<generate-a-different-secure-random-32-character-string>
```

**To generate secure secrets, run:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### **Step 7: Configure NGINX**

```bash
# Copy production NGINX configuration
cp /root/fieldx-deploy/nginx/nginx.prod.conf /etc/nginx/nginx.conf

# Create web-admin directory
mkdir -p /var/www/fieldx/web-admin

# Copy built web-admin files
cp -r /root/fieldx-deploy/packages/web-admin/dist/* /var/www/fieldx/web-admin/

# Test NGINX configuration
nginx -t

# If test passes, restart NGINX
systemctl restart nginx
systemctl enable nginx
```

---

### **Step 8: Start Backend with PM2**

```bash
cd /root/fieldx-deploy

# Copy PM2 ecosystem config
cp deployment-files/ecosystem.config.js .

# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the command it outputs (usually: sudo env PATH=...)

# Check PM2 status
pm2 status
pm2 logs fieldx-api
```

---

## 🔍 Verification Steps

### **1. Check Backend Health**

```bash
# From VPS
curl http://localhost:5000/health

# Expected response:
# {"status":"ok","message":"Server is running"}
```

### **2. Check NGINX**

```bash
# Check NGINX status
systemctl status nginx

# Test from VPS
curl http://localhost/health
```

### **3. Check from External**

From your local machine browser, visit:
- **Backend Health:** `http://72.61.227.176:5000/health`
- **Web Admin:** `http://72.61.227.176/`
- **API Test:** `http://72.61.227.176/api/health`

---

## 📊 Monitoring and Management

### **PM2 Commands**

```bash
# View application status
pm2 status

# View logs
pm2 logs fieldx-api

# View only error logs
pm2 logs fieldx-api --err

# Restart application
pm2 restart fieldx-api

# Stop application
pm2 stop fieldx-api

# Delete from PM2
pm2 delete fieldx-api

# Monitor in real-time
pm2 monit
```

### **NGINX Commands**

```bash
# Check status
systemctl status nginx

# Restart NGINX
systemctl restart nginx

# Reload configuration (no downtime)
systemctl reload nginx

# View error logs
tail -f /var/log/nginx/error.log

# View access logs
tail -f /var/log/nginx/access.log
```

---

## 🔥 Firewall Configuration

```bash
# Install UFW if not installed
apt install -y ufw

# Allow SSH (IMPORTANT: Do this first!)
ufw allow 22/tcp

# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS (for future SSL)
ufw allow 443/tcp

# Allow backend port (optional, NGINX proxies it)
ufw allow 5000/tcp

# Enable firewall
ufw enable

# Check status
ufw status
```

---

## 🔄 Updating the Application

### **Update Code**

```bash
cd /root/fieldx-deploy

# Stop PM2 application
pm2 stop fieldx-api

# Pull latest code (if using Git)
git pull origin main

# Or upload new files via SCP/WinSCP

# Install any new dependencies
cd packages/server
npm install --production
cd ../..

# Rebuild web-admin
cd packages/web-admin
npm install
npm run build
cd ../..

# Copy new build to NGINX directory
cp -r packages/web-admin/dist/* /var/www/fieldx/web-admin/

# Restart PM2 application
pm2 restart fieldx-api

# Reload NGINX
systemctl reload nginx
```

---

## 🛠️ Troubleshooting

### **Backend Not Starting**

```bash
# Check PM2 logs
pm2 logs fieldx-api --lines 100

# Check if port 5000 is in use
netstat -tulpn | grep 5000

# Check MongoDB connection
# Verify MONGODB_URI in .env file

# Restart with verbose logging
pm2 delete fieldx-api
NODE_ENV=production pm2 start packages/server/src/server.js --name fieldx-api
```

### **NGINX 502 Bad Gateway**

```bash
# Check if backend is running
pm2 status

# Check NGINX error logs
tail -f /var/log/nginx/error.log

# Verify backend is listening
curl http://localhost:5000/health

# Check NGINX configuration
nginx -t

# Restart both services
pm2 restart fieldx-api
systemctl restart nginx
```

### **Web Admin Not Loading**

```bash
# Check if files exist
ls -la /var/www/fieldx/web-admin/

# Check NGINX error logs
tail -f /var/log/nginx/error.log

# Verify NGINX is serving files
curl http://localhost/

# Check file permissions
chmod -R 755 /var/www/fieldx/web-admin/
```

### **API Calls Failing**

```bash
# Check CORS settings in .env
# Verify CORS_ORIGIN includes your VPS IP

# Check backend logs
pm2 logs fieldx-api

# Test API directly
curl http://localhost:5000/api/health

# Test through NGINX
curl http://localhost/api/health
```

---

## 📱 Mobile App Configuration

After deployment, update mobile apps to use VPS IP:

### **Mobile App (.env)**
```env
EXPO_PUBLIC_API_URL=http://72.61.227.176:5000/api
```

### **Android Admin (.env)**
```env
REACT_NATIVE_API_URL=http://72.61.227.176:5000/api
```

**Note:** Mobile devices must be able to reach the VPS IP. Test by visiting `http://72.61.227.176:5000/health` from your mobile browser.

---

## 🔒 Security Recommendations

### **1. Change Default Passwords**

```bash
# Change root password
passwd

# Create a non-root user (recommended)
adduser fieldx
usermod -aG sudo fieldx

# Use the new user for deployment
su - fieldx
```

### **2. Setup SSH Key Authentication**

```bash
# On your local machine, generate SSH key
ssh-keygen -t rsa -b 4096

# Copy public key to VPS
ssh-copy-id root@72.61.227.176

# Disable password authentication (optional)
nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
systemctl restart sshd
```

### **3. Install Fail2Ban**

```bash
apt install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

### **4. Regular Updates**

```bash
# Update system packages weekly
apt update && apt upgrade -y

# Update Node.js packages
cd /root/fieldx-deploy/packages/server
npm update
```

---

## 📊 Performance Optimization

### **1. PM2 Cluster Mode**

Already configured in `ecosystem.config.js` with 2 instances. Adjust based on CPU cores:

```bash
# Check CPU cores
nproc

# Update ecosystem.config.js
# instances: 2  (for 2 CPU cores)
# instances: 4  (for 4 CPU cores)
# instances: 'max'  (use all available cores)
```

### **2. NGINX Caching**

Add to NGINX config for better performance:

```nginx
# Add inside http block
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=100m inactive=60m;

# Add inside location /api block
proxy_cache api_cache;
proxy_cache_valid 200 5m;
proxy_cache_bypass $http_cache_control;
add_header X-Cache-Status $upstream_cache_status;
```

---

## 🎯 Next Steps

### **1. Setup Domain Name (Optional)**

If you have a domain:

```bash
# Update NGINX server_name
nano /etc/nginx/nginx.conf
# Change: server_name yourdomain.com www.yourdomain.com;

# Install SSL certificate
apt install -y certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
certbot renew --dry-run
```

### **2. Setup Automated Backups**

```bash
# Copy backup script
cp /root/fieldx-deploy/deployment-files/backup-script.sh /root/

# Make executable
chmod +x /root/backup-script.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /root/backup-script.sh
```

### **3. Setup Monitoring**

```bash
# Copy health check script
cp /root/fieldx-deploy/deployment-files/health-check.sh /root/

# Make executable
chmod +x /root/health-check.sh

# Add to crontab (hourly)
crontab -e
# Add: 0 * * * * /root/health-check.sh
```

---

## ✅ Deployment Complete!

Your FieldX application should now be running on:

- **Web Admin:** http://72.61.227.176/
- **Backend API:** http://72.61.227.176:5000/api
- **Health Check:** http://72.61.227.176/health

### **Quick Status Check**

```bash
# Check all services
pm2 status
systemctl status nginx
ufw status

# View logs
pm2 logs fieldx-api --lines 50
tail -f /var/log/nginx/access.log
```

---

## 📞 Support

If you encounter issues:

1. Check PM2 logs: `pm2 logs fieldx-api`
2. Check NGINX logs: `tail -f /var/log/nginx/error.log`
3. Verify services: `pm2 status` and `systemctl status nginx`
4. Test connectivity: `curl http://localhost:5000/health`

---

**Deployment Date:** November 26, 2024
**VPS IP:** 72.61.227.176
**Status:** Ready for Deployment ✅
