# FieldX - Production Deployment Guide (VPS)

**Last Updated:** 2025-11-16  
**Target Platform:** VPS (Virtual Private Server)  
**Supported Providers:** AWS EC2, Azure VM, GCP Compute Engine, DigitalOcean Droplets

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [VPS Requirements](#vps-requirements)
3. [VPS Provider Setup](#vps-provider-setup)
4. [Server Preparation](#server-preparation)
5. [Application Deployment](#application-deployment)
6. [Database Setup](#database-setup)
7. [NGINX Configuration](#nginx-configuration)
8. [SSL/HTTPS Setup](#ssl-https-setup)
9. [Security Configuration](#security-configuration)
10. [Mobile App Deployment](#mobile-app-deployment)
11. [Desktop App Deployment](#desktop-app-deployment)
12. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🎯 Overview

### Application Architecture

**FieldX** consists of 4 components:

1. **Backend API (Node.js/Express)**
   - Deployed on VPS
   - Managed by PM2
   - Proxied by NGINX
   - Port: 5000 (internal)

2. **Web Admin (React)**
   - Static files served by NGINX
   - Accessible via browser
   - For admin users only
   - Port: 80/443 (HTTPS)

3. **Mobile App (React Native/Expo)**
   - Android APK distributed to users
   - For field agents (with GPS tracking)
   - Admins can also use mobile app
   - Connects to backend API

4. **Desktop App (Electron)**
   - Windows installer distributed to admins
   - For admin users only
   - Connects to backend API

### Deployment Flow

```
Internet
    │
    ├─→ NGINX (Port 80/443)
    │       ├─→ Static Files (Web Admin)
    │       └─→ Reverse Proxy → Backend API (Port 5000)
    │
    ├─→ Mobile App (Android) → Backend API
    │
    └─→ Desktop App (Windows) → Backend API
```

---

## 💻 VPS Requirements

### Minimum Specifications

- **OS:** Ubuntu 22.04 LTS (recommended)
- **RAM:** 2GB minimum, 4GB recommended
- **CPU:** 2 cores minimum
- **Storage:** 20GB minimum, 40GB recommended
- **Network:** Public IP address
- **Bandwidth:** Unmetered or 1TB+

### Recommended Specifications (Production)

- **RAM:** 4GB - 8GB
- **CPU:** 4 cores
- **Storage:** 50GB SSD
- **Bandwidth:** Unmetered

### Cost Estimates (Monthly)

- **DigitalOcean:** $12-24 (Basic/Regular Droplet)
- **AWS EC2:** $15-30 (t3.small/t3.medium)
- **Azure VM:** $15-30 (B2s/B2ms)
- **GCP Compute:** $15-30 (e2-small/e2-medium)

---

## 🚀 VPS Provider Setup

### Option 1: DigitalOcean Droplet (Recommended for Beginners)

**Step 1: Create Account**
1. Go to https://www.digitalocean.com/
2. Sign up for account
3. Add payment method

**Step 2: Create Droplet**
1. Click "Create" → "Droplets"
2. Choose image: **Ubuntu 22.04 LTS**
3. Choose plan: **Basic** ($12/month - 2GB RAM, 1 CPU)
4. Choose datacenter region (closest to your users)
5. Authentication: **SSH Key** (recommended) or Password
6. Hostname: `fieldx-production`
7. Click "Create Droplet"

**Step 3: Note IP Address**
- Copy the public IP address (e.g., 123.45.67.89)

---

### Option 2: AWS EC2 Instance

**Step 1: Create Account**
1. Go to https://aws.amazon.com/
2. Sign up for AWS account
3. Add payment method

**Step 2: Launch EC2 Instance**
1. Go to EC2 Dashboard
2. Click "Launch Instance"
3. Name: `fieldx-production`
4. AMI: **Ubuntu Server 22.04 LTS**
5. Instance type: **t3.small** (2GB RAM, 2 vCPU)
6. Key pair: Create new or use existing
7. Network settings:
   - Allow SSH (port 22)
   - Allow HTTP (port 80)
   - Allow HTTPS (port 443)
8. Storage: 20GB gp3
9. Click "Launch Instance"

**Step 3: Elastic IP (Optional but Recommended)**
1. Allocate Elastic IP
2. Associate with instance
3. Note the IP address

---

### Option 3: Azure Virtual Machine

**Step 1: Create Account**
1. Go to https://azure.microsoft.com/
2. Sign up for Azure account
3. Add payment method

**Step 2: Create VM**
1. Go to "Virtual Machines"
2. Click "Create" → "Azure virtual machine"
3. Resource group: Create new `fieldx-rg`
4. VM name: `fieldx-production`
5. Region: Choose closest to users
6. Image: **Ubuntu Server 22.04 LTS**
7. Size: **Standard_B2s** (2 vCPU, 4GB RAM)
8. Authentication: SSH public key
9. Inbound ports: SSH (22), HTTP (80), HTTPS (443)
10. Click "Review + create"

**Step 3: Note Public IP**
- Find public IP in VM overview

---

### Option 4: GCP Compute Engine

**Step 1: Create Account**
1. Go to https://cloud.google.com/
2. Sign up for GCP account
3. Add payment method

**Step 2: Create VM Instance**
1. Go to "Compute Engine" → "VM instances"
2. Click "Create Instance"
3. Name: `fieldx-production`
4. Region: Choose closest to users
5. Machine type: **e2-small** (2 vCPU, 2GB RAM)
6. Boot disk: **Ubuntu 22.04 LTS**, 20GB
7. Firewall: Allow HTTP and HTTPS traffic
8. Click "Create"

**Step 3: Reserve Static IP**
1. Go to "VPC network" → "External IP addresses"
2. Reserve static address
3. Attach to instance
4. Note the IP address

---

## 🔧 Server Preparation

### Step 1: Connect to VPS via SSH

**Using SSH Key (Recommended):**
```bash
ssh root@YOUR_SERVER_IP
# OR
ssh -i /path/to/private-key.pem ubuntu@YOUR_SERVER_IP
```

**Using Password:**
```bash
ssh root@YOUR_SERVER_IP
# Enter password when prompted
```

---

### Step 2: Update System Packages

```bash
# Update package list
sudo apt update

# Upgrade installed packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential
```

---

### Step 3: Create Non-Root User (Security Best Practice)

```bash
# Create user
sudo adduser fieldx

# Add to sudo group
sudo usermod -aG sudo fieldx

# Switch to new user
su - fieldx
```

**For subsequent steps, use the `fieldx` user.**

---

### Step 4: Install Node.js 18+

```bash
# Install Node.js 18.x LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x or higher
```

---

### Step 5: Install MongoDB 6.0+

**Option A: Install MongoDB Locally (Recommended for VPS)**

```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package list
sudo apt update

# Install MongoDB
sudo apt install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod

# Enable MongoDB to start on boot
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod
```

**Option B: Use MongoDB Atlas (Cloud)**

1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Whitelist VPS IP address
4. Get connection string
5. Use in .env file

---

### Step 6: Install NGINX

```bash
# Install NGINX
sudo apt install -y nginx

# Start NGINX
sudo systemctl start nginx

# Enable NGINX to start on boot
sudo systemctl enable nginx

# Verify NGINX is running
sudo systemctl status nginx

# Test: Open browser and navigate to http://YOUR_SERVER_IP
# You should see "Welcome to nginx!" page
```

---

### Step 7: Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
```

---

### Step 8: Install Certbot (SSL Certificates)

```bash
# Install Certbot and NGINX plugin
sudo apt install -y certbot python3-certbot-nginx

# Verify installation
certbot --version
```

---

### Step 9: Configure Firewall (UFW)

```bash
# Allow SSH (IMPORTANT: Do this first!)
sudo ufw allow OpenSSH

# Allow HTTP
sudo ufw allow 'Nginx HTTP'

# Allow HTTPS
sudo ufw allow 'Nginx HTTPS'

# Enable firewall
sudo ufw enable

# Verify firewall status
sudo ufw status
```

**Expected output:**
```
Status: active

To                         Action      From
--                         ------      ----
OpenSSH                    ALLOW       Anywhere
Nginx HTTP                 ALLOW       Anywhere
Nginx HTTPS                ALLOW       Anywhere
```

---

## 📦 Application Deployment

### Step 1: Clone Repository

```bash
# Navigate to home directory
cd ~

# Clone repository (replace with your repo URL)
git clone https://github.com/your-username/fieldx.git

# OR upload files via SCP/SFTP
# scp -r /local/path/to/fieldx root@YOUR_SERVER_IP:/home/fieldx/

# Navigate to project
cd fieldx
```

---

### Step 2: Install Dependencies

```bash
# Backend dependencies
cd packages/server
npm install --production

# Web admin dependencies
cd ../web-admin
npm install

# Return to project root
cd ../..
```

---

### Step 3: Configure Environment Variables

```bash
# Create production .env file
cd packages/server
nano .env
```

**Production .env configuration:**

```env
# ========================================
# PRODUCTION ENVIRONMENT VARIABLES
# ========================================

# Server Configuration
NODE_ENV=production
PORT=5000

# Database (Local MongoDB)
MONGODB_URI=mongodb://localhost:27017/fieldx

# OR MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fieldx?retryWrites=true&w=majority

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=CHANGE_THIS_TO_STRONG_RANDOM_STRING_MIN_32_CHARS
JWT_REFRESH_SECRET=CHANGE_THIS_TO_ANOTHER_STRONG_RANDOM_STRING
JWT_EXPIRE=1d
JWT_REFRESH_EXPIRE=7d

# Google Maps API
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# File Upload
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Distance Calculation
DEFAULT_DISTANCE_RATE=8

# CORS (Your domain)
CORS_ORIGIN=https://yourdomain.com
```

**Generate strong JWT secrets:**
```bash
# Generate random strings for JWT secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Save and exit:** Press `Ctrl+X`, then `Y`, then `Enter`

---

### Step 4: Create Default Users

```bash
# Run seed script
cd ~/fieldx/packages/server
npm run seed
```

**Default users created:**
- Super Admin: superadmin@fieldx.com / Superadmin@001
- Admin: admin@fieldx.com / Admin@001
- Field Agent: user@fieldx.com / User@001

**⚠️ IMPORTANT:** Change these passwords immediately after first login!

---

### Step 5: Build Web Admin

```bash
# Navigate to web admin
cd ~/fieldx/packages/web-admin

# Create production .env
nano .env
```

**Web admin .env:**
```env
VITE_API_URL=https://yourdomain.com/api
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

```bash
# Build for production
npm run build

# Build output will be in dist/ folder
```

---

### Step 6: Start Backend with PM2

```bash
# Navigate to backend
cd ~/fieldx/packages/server

# Start with PM2
pm2 start src/server.js --name fieldx-api

# Save PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup

# Follow the command output instructions
```

**PM2 Commands:**
```bash
# View logs
pm2 logs fieldx-api

# Restart
pm2 restart fieldx-api

# Stop
pm2 stop fieldx-api

# Status
pm2 status

# Monitor
pm2 monit
```

---

## 🗄️ Database Setup

### MongoDB Security Configuration

```bash
# Connect to MongoDB shell
mongosh

# Switch to admin database
use admin

# Create admin user
db.createUser({
  user: "admin",
  pwd: "STRONG_PASSWORD_HERE",
  roles: [ { role: "userAdminAnyDatabase", db: "admin" }, "readWriteAnyDatabase" ]
})

# Exit
exit
```

**Enable authentication:**

```bash
# Edit MongoDB config
sudo nano /etc/mongod.conf
```

**Add/modify:**
```yaml
security:
  authorization: enabled
```

**Restart MongoDB:**
```bash
sudo systemctl restart mongod
```

**Update .env with authenticated connection:**
```env
MONGODB_URI=mongodb://admin:STRONG_PASSWORD_HERE@localhost:27017/fieldx?authSource=admin
```

---

### Database Backup Strategy

**Create backup script:**

```bash
# Create backup directory
mkdir -p ~/backups

# Create backup script
nano ~/backup-db.sh
```

**Backup script content:**
```bash
#!/bin/bash
# MongoDB Backup Script

BACKUP_DIR=~/backups
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="fieldx_backup_$DATE"

# Create backup
mongodump --uri="mongodb://admin:PASSWORD@localhost:27017/fieldx?authSource=admin" --out="$BACKUP_DIR/$BACKUP_NAME"

# Compress backup
tar -czf "$BACKUP_DIR/$BACKUP_NAME.tar.gz" -C "$BACKUP_DIR" "$BACKUP_NAME"

# Remove uncompressed backup
rm -rf "$BACKUP_DIR/$BACKUP_NAME"

# Keep only last 7 days of backups
find $BACKUP_DIR -name "fieldx_backup_*.tar.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_NAME.tar.gz"
```

**Make executable:**
```bash
chmod +x ~/backup-db.sh
```

**Schedule daily backups (cron):**
```bash
# Edit crontab
crontab -e

# Add line (runs daily at 2 AM)
0 2 * * * /home/fieldx/backup-db.sh >> /home/fieldx/backup.log 2>&1
```

---

## 🌐 NGINX Configuration

### Step 1: Create NGINX Configuration

```bash
# Create NGINX config file
sudo nano /etc/nginx/sites-available/fieldx
```

**NGINX configuration:**

```nginx
# FieldX NGINX Configuration

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    # Certbot challenge
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # Redirect all other traffic to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL certificates (will be added by Certbot)
    # ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Web Admin (React static files)
    root /home/fieldx/fieldx/packages/web-admin/dist;
    index index.html;

    # API reverse proxy
    location /api {
        proxy_pass http://72.61.227.176:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://72.61.227.176:5000;
        access_log off;
    }

    # React Router support (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to hidden files
    location ~ /\. {
        deny all;
    }

    # File upload size limit
    client_max_body_size 10M;
}
```

**Replace `yourdomain.com` with your actual domain!**

---

### Step 2: Enable Configuration

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/fieldx /etc/nginx/sites-enabled/

# Remove default config
sudo rm /etc/nginx/sites-enabled/default

# Test NGINX configuration
sudo nginx -t

# Reload NGINX
sudo systemctl reload nginx
```

---

## 🔒 SSL/HTTPS Setup

### Step 1: Point Domain to VPS

**Before running Certbot, ensure:**
1. You own a domain name (e.g., from Namecheap, GoDaddy, etc.)
2. Domain DNS A record points to your VPS IP address
3. Wait for DNS propagation (5-30 minutes)

**DNS Configuration:**
```
Type: A
Name: @
Value: YOUR_SERVER_IP
TTL: 3600

Type: A
Name: www
Value: YOUR_SERVER_IP
TTL: 3600
```

---

### Step 2: Obtain SSL Certificate

```bash
# Run Certbot
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# - Enter email address
# - Agree to terms
# - Choose whether to redirect HTTP to HTTPS (recommended: Yes)
```

**Certbot will automatically:**
- Obtain SSL certificate from Let's Encrypt
- Update NGINX configuration
- Set up auto-renewal

---

### Step 3: Test SSL

```bash
# Test auto-renewal
sudo certbot renew --dry-run
```

**Visit your site:**
- https://yourdomain.com (should show padlock icon)

---

### Step 4: Auto-Renewal

Certbot automatically sets up a cron job for renewal. Verify:

```bash
# Check renewal timer
sudo systemctl status certbot.timer
```

Certificates auto-renew every 60 days.

---

## 🔐 Security Configuration

### 1. Secure MongoDB

✅ Already covered in Database Setup section

---

### 2. Secure SSH

```bash
# Edit SSH config
sudo nano /etc/ssh/sshd_config
```

**Recommended settings:**
```
# Disable root login
PermitRootLogin no

# Disable password authentication (use SSH keys only)
PasswordAuthentication no

# Change default port (optional)
Port 2222
```

**Restart SSH:**
```bash
sudo systemctl restart sshd
```

**⚠️ WARNING:** Test new SSH connection before closing current session!

---

### 3. Configure Fail2Ban (Brute Force Protection)

```bash
# Install Fail2Ban
sudo apt install -y fail2ban

# Create local config
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Edit config
sudo nano /etc/fail2ban/jail.local
```

**Enable SSH protection:**
```ini
[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
```

**Start Fail2Ban:**
```bash
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

---

### 4. Keep System Updated

```bash
# Enable automatic security updates
sudo apt install -y unattended-upgrades

# Configure
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## 📱 Mobile App Deployment

### Step 1: Update API URL

```bash
# On your development machine
cd packages/mobile

# Edit .env
nano .env
```

**Production .env:**
```env
API_URL=https://yourdomain.com/api
```

---

### Step 2: Build Android APK

**Using EAS Build (Recommended):**

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build APK
eas build --platform android --profile production
```

**OR Using Expo Build (Legacy):**

```bash
# Build APK
expo build:android -t apk

# Download APK when ready
```

---

### Step 3: Sign APK (Optional but Recommended)

Follow Android signing guide:
https://developer.android.com/studio/publish/app-signing

---

### Step 4: Distribute APK

**Options:**
1. **Direct Download:** Host APK on your server
2. **Email:** Send APK to users
3. **Google Drive:** Share link
4. **Internal Distribution:** Use Firebase App Distribution

**⚠️ Note:** For Google Play Store, additional steps required (not covered here)

---

## 🖥️ Desktop App Deployment

### Step 1: Update API URL

```bash
# On your development machine
cd packages/desktop-admin

# Edit .env
nano .env
```

**Production .env:**
```env
NODE_ENV=production
VITE_API_URL=https://yourdomain.com/api
```

---

### Step 2: Build Web Admin for Desktop

```bash
# Build web admin
cd ../web-admin
npm run build

# Copy to desktop app
cd ../desktop-admin
rm -rf dist
cp -r ../web-admin/dist ./dist
```

---

### Step 3: Build Windows Installer

```bash
# Install dependencies
npm install

# Build installer
npm run build
```

**Output:** `release/FieldX Admin Setup 1.0.0.exe`

---

### Step 4: Code Signing (Optional but Recommended)

Purchase code signing certificate and sign the installer.

---

### Step 5: Distribute Installer

**Options:**
1. **Direct Download:** Host on your server
2. **Email:** Send to admin users
3. **Network Share:** Place on company network
4. **USB Drive:** Physical distribution

---

## 📊 Monitoring & Maintenance

### 1. PM2 Monitoring

```bash
# View logs
pm2 logs fieldx-api

# Monitor resources
pm2 monit

# View process info
pm2 info fieldx-api
```

---

### 2. NGINX Logs

```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

---

### 3. MongoDB Logs

```bash
# View logs
sudo tail -f /var/log/mongodb/mongod.log
```

---

### 4. System Resources

```bash
# Disk usage
df -h

# Memory usage
free -h

# CPU usage
top

# OR use htop
sudo apt install htop
htop
```

---

### 5. Application Updates

```bash
# Pull latest code
cd ~/fieldx
git pull origin main

# Update backend
cd packages/server
npm install --production
pm2 restart fieldx-api

# Update web admin
cd ../web-admin
npm install
npm run build
sudo systemctl reload nginx
```

---

### 6. Database Maintenance

```bash
# Run backup manually
~/backup-db.sh

# Check database size
mongosh
use fieldx
db.stats()
```

---

## 🆘 Troubleshooting

### Backend Not Starting

```bash
# Check PM2 logs
pm2 logs fieldx-api

# Check if port 5000 is in use
sudo lsof -i :5000

# Restart backend
pm2 restart fieldx-api
```

---

### NGINX Errors

```bash
# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/error.log

# Restart NGINX
sudo systemctl restart nginx
```

---

### MongoDB Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod

# Check logs
sudo tail -f /var/log/mongodb/mongod.log
```

---

### SSL Certificate Issues

```bash
# Renew certificate manually
sudo certbot renew

# Check certificate expiry
sudo certbot certificates
```

---

## 📝 Post-Deployment Checklist

- [ ] VPS created and accessible via SSH
- [ ] All software installed (Node.js, MongoDB, NGINX, PM2, Certbot)
- [ ] Firewall configured (UFW)
- [ ] Application code deployed
- [ ] Environment variables configured
- [ ] Default users created
- [ ] Backend running with PM2
- [ ] Web admin built and served by NGINX
- [ ] Domain DNS configured
- [ ] SSL certificate obtained and working
- [ ] HTTPS redirect working
- [ ] MongoDB secured with authentication
- [ ] Database backups scheduled
- [ ] Mobile APK built and distributed
- [ ] Desktop installer built and distributed
- [ ] Monitoring set up
- [ ] Default passwords changed
- [ ] Security best practices applied

---

## 🎉 Deployment Complete!

Your FieldX application is now deployed and accessible at:

- **Web Admin:** https://yourdomain.com
- **API:** https://yourdomain.com/api
- **Mobile App:** Connects to https://yourdomain.com/api
- **Desktop App:** Connects to https://yourdomain.com/api

**Default Login:**
- Super Admin: superadmin@fieldx.com / Superadmin@001
- Admin: admin@fieldx.com / Admin@001
- User: user@fieldx.com / User@001

**⚠️ IMPORTANT:** Change all default passwords immediately!

---

**For support or issues, refer to:**
- RUN_TESTS.md - Testing guide
- README.md - Project overview
- DEVELOPER_GUIDE.md - Development documentation

---

**Last Updated:** 2025-11-16  
**Version:** 1.0.0

