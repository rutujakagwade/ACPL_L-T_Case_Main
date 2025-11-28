# FieldX Hostinger VPS Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Server Preparation and Security](#server-preparation-and-security)
3. [Software Installation](#software-installation)
4. [Environment Configuration](#environment-configuration)
5. [Code Deployment](#code-deployment)
6. [Database Setup](#database-setup)
7. [Service Configuration](#service-configuration)
8. [Domain Configuration and SSL](#domain-configuration-and-ssl)
9. [NGINX Reverse Proxy](#nginx-reverse-proxy)
10. [Firewall and Security](#firewall-and-security)
11. [Testing and Monitoring](#testing-and-monitoring)
12. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements
- **Hostinger VPS** with Ubuntu 20.04/22.04 LTS
- **Minimum:** 2 CPU cores, 4GB RAM, 20GB storage
- **Recommended:** 4 CPU cores, 8GB RAM, 50GB storage
- **Root access** or sudo privileges
- **Domain name** (optional but recommended)

### Required Information
- Server IP address
- Domain name (if using custom domain)
- SSH key pairs (for secure access)
- MongoDB Atlas credentials (if using cloud database)

---

## 1. Server Preparation and Security

### 1.1 Initial Server Setup

```bash
# Connect to your Hostinger VPS
ssh root@your_server_ip

# Update system packages
apt update && apt upgrade -y

# Install essential packages
apt install -y curl wget git unzip software-properties-common
```

### 1.2 Create Non-Root User

```bash
# Create deployment user
adduser fieldx

# Add user to sudo group
usermod -aG sudo fieldx

# Switch to deployment user
su - fieldx
```

### 1.3 SSH Key Setup (Recommended)

```bash
# Generate SSH key pair on your local machine
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# Copy public key to server
ssh-copy-id fieldx@your_server_ip

# Disable password authentication (optional but recommended)
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
# Set: PubkeyAuthentication yes

# Restart SSH service
sudo systemctl restart sshd
```

### 1.4 Timezone and Locale Setup

```bash
# Set timezone
sudo timedatectl set-timezone Asia/Kolkata

# Set locale
sudo locale-gen en_US.UTF-8
sudo update-locale LANG=en_US.UTF-8
```

---

## 2. Software Installation

### 2.1 Node.js Installation

```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version  # Should be v18.x.x
npm --version   # Should be 9.x.x

# Install PM2 globally
sudo npm install -g pm2

# Install additional Node.js tools
sudo npm install -g npm-check-updates
```

### 2.2 MongoDB Installation (Local)

```bash
# Add MongoDB repository
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Enable and start MongoDB
sudo systemctl enable mongod
sudo systemctl start mongod
sudo systemctl status mongod

# Verify MongoDB installation
mongo --version
```

### 2.3 Docker and Docker Compose

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

### 2.4 NGINX Installation

```bash
# Install NGINX
sudo apt install -y nginx

# Enable and start NGINX
sudo systemctl enable nginx
sudo systemctl start nginx
sudo systemctl status nginx

# Verify installation
nginx -v
```

### 2.5 Additional Tools

```bash
# Install monitoring tools
sudo apt install -y htop iotop nethogs

# Install security tools
sudo apt install -y fail2ban ufw

# Install certificate tools
sudo apt install -y certbot python3-certbot-nginx
```

---

## 3. Environment Configuration

### 3.1 Create Project Directory

```bash
# Create project structure
mkdir -p ~/fieldx-deploy
cd ~/fieldx-deploy

# Create subdirectories
mkdir -p {config,logs,backups,ssl}
```

### 3.2 Environment Variables Setup

```bash
# Create production environment file
nano ~/fieldx-deploy/.env.production
```

Add the following content to `.env.production`:

```env
# ========================================
# PRODUCTION ENVIRONMENT VARIABLES
# ========================================

# Server Configuration
NODE_ENV=production
PORT=5000

# Database Configuration (Choose one option)

# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/fieldx

# Option 2: MongoDB Atlas (Recommended for production)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fieldx?retryWrites=true&w=majority

# JWT Configuration (CHANGE THESE!)
JWT_SECRET=your_super_secure_jwt_secret_key_min_32_characters
JWT_REFRESH_SECRET=your_super_secure_jwt_refresh_secret_key_min_32_characters
JWT_EXPIRE=1d
JWT_REFRESH_EXPIRE=7d

# API Configuration
API_URL=https://yourdomain.com/api
FRONTEND_URL=https://yourdomain.com

# Google Maps API (Optional)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# File Upload Configuration
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_PATH=./uploads

# Security Configuration
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (if needed)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Docker Configuration
MONGO_PASSWORD=fieldx_mongo_secure_password
```

### 3.3 Create NGINX Environment File

```bash
# Create NGINX environment file
nano ~/fieldx-deploy/.env.nginx
```

```env
# NGINX Environment Variables
DOMAIN_NAME=yourdomain.com
BACKEND_PORT=5000
```

---

## 4. Code Deployment

### 4.1 Git Repository Setup

```bash
# Clone your FieldX repository
cd ~/fieldx-deploy
git clone https://github.com/yourusername/fieldx-project.git .

# Or if using SSH
# git clone git@github.com:yourusername/fieldx-project.git .
```

### 4.2 File Transfer Alternative (if no Git)

```bash
# Create deployment script for file transfer
nano ~/deploy-files.sh

# Content:
#!/bin/bash
echo "Transfer FieldX files to server"
echo "Run from your local machine:"
echo "scp -r /path/to/fieldx-project/* fieldx@your_server_ip:~/fieldx-deploy/"
chmod +x ~/deploy-files.sh
```

### 4.3 Build Frontend

```bash
# Install dependencies for all packages
cd ~/fieldx-deploy

# Install server dependencies
cd packages/server
npm install --production

# Install and build web admin
cd ../web-admin
npm install
npm run build

# Create production build directory
mkdir -p ~/fieldx-deploy/nginx/html
cp -r dist/* ~/fieldx-deploy/nginx/html/

# Return to project root
cd ~/fieldx-deploy
```

---

## 5. Database Setup

### 5.1 Local MongoDB Setup

```bash
# Create MongoDB database and user
mongo

# In MongoDB shell:
use fieldx
db.createUser({
  user: "fieldxuser",
  pwd: "fieldx_secure_password",
  roles: [
    { role: "readWrite", db: "fieldx" }
  ]
})

# Create initial admin user
db.users.insertOne({
  name: "Admin User",
  email: "admin@yourdomain.com",
  role: "admin",
  password: "$2b$10$hashed_password_here", // Use bcrypt to hash
  createdAt: new Date(),
  updatedAt: new Date()
})

exit
```

### 5.2 MongoDB Security

```bash
# Secure MongoDB installation
sudo nano /etc/mongod.conf

# Add security configuration:
# security:
#   authorization: enabled

# Restart MongoDB
sudo systemctl restart mongod

# Test connection
mongo -u fieldxuser -p fieldx_secure_password --authenticationDatabase fieldx
```

### 5.3 Database Backup Setup

```bash
# Create backup script
nano ~/fieldx-deploy/scripts/backup-db.sh

#!/bin/bash
BACKUP_DIR=~/fieldx-deploy/backups
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/fieldx_backup_$DATE.gz"

mkdir -p $BACKUP_DIR

# Create backup
mongodump --uri="mongodb://fieldxuser:fieldx_secure_password@localhost:27017/fieldx" --archive=$BACKUP_FILE --gzip

# Keep only last 7 days of backups
find $BACKUP_DIR -name "fieldx_backup_*.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE"

# Make executable
chmod +x ~/fieldx-deploy/scripts/backup-db.sh
```

### 5.4 Automated Backup (Cron)

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /home/fieldx/fieldx-deploy/scripts/backup-db.sh
```

---

## 6. Service Configuration

### 6.1 PM2 Configuration

```bash
# Create PM2 ecosystem file
nano ~/fieldx-deploy/ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'fieldx-api',
    script: 'packages/server/src/server.js',
    cwd: '/home/fieldx/fieldx-deploy',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    env_file: '.env.production',
    log_file: './logs/pm2-combined.log',
    out_file: './logs/pm2-out.log',
    error_file: './logs/pm2-error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    max_memory_restart: '1G',
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s'
  }]
}
```

### 6.2 Start Services with PM2

```bash
# Start the application with PM2
cd ~/fieldx-deploy
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
# Follow the instructions provided by PM2

# Monitor application
pm2 monit

# Check status
pm2 status
```

### 6.3 Docker Services Setup

```bash
# Update docker-compose.yml for production
nano ~/fieldx-deploy/docker-compose.prod.yml
```

```yaml
version: '3.8'

services:
  # MongoDB Database
  mongodb:
    image: mongo:6.0
    container_name: fieldx_mongo
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:-fieldx_mongo_secure_password}
      MONGO_INITDB_DATABASE: fieldx
    volumes:
      - ./data/mongodb:/data/db
      - ./data/mongodb_config:/data/configdb
    ports:
      - "127.0.0.1:27017:27017"
    networks:
      - fieldx_network
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/fieldx --quiet
      interval: 30s
      timeout: 10s
      retries: 3

  # Backend API Server
  backend:
    build:
      context: ./packages/server
      dockerfile: Dockerfile
    container_name: fieldx_backend
    restart: always
    environment:
      - NODE_ENV=production
      - PORT=5000
      - MONGODB_URI=mongodb://admin:${MONGO_PASSWORD}@mongodb:27017/fieldx?authSource=admin
    env_file:
      - ./.env.production
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    ports:
      - "127.0.0.1:5000:5000"
    depends_on:
      mongodb:
        condition: service_healthy
    networks:
      - fieldx_network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # NGINX Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: fieldx_nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/html:/usr/share/nginx/html
      - ./ssl:/etc/nginx/ssl
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - backend
    networks:
      - fieldx_network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3

networks:
  fieldx_network:
    driver: bridge

volumes:
  mongodb_data:
  mongodb_config:
```

---

## 7. Domain Configuration and SSL

### 7.1 DNS Configuration

```bash
# DNS Records Setup (in your domain provider):
# A     @           your_server_ip
# A     www         your_server_ip
# CNAME api         yourdomain.com
```

### 7.2 Let's Encrypt SSL Setup

```bash
# Install Certbot (if not already installed)
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run

# Add renewal to crontab
crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 7.3 SSL Certificate Renewal Script

```bash
# Create renewal script
nano ~/fieldx-deploy/scripts/ssl-renew.sh

#!/bin/bash
echo "Checking SSL certificate renewal..."
sudo certbot renew --quiet
sudo nginx -s reload
echo "SSL renewal check completed"

chmod +x ~/fieldx-deploy/scripts/ssl-renew.sh
```

---

## 8. NGINX Reverse Proxy

### 8.1 Production NGINX Configuration

```bash
# Create production NGINX configuration
nano ~/fieldx-deploy/nginx/nginx.prod.conf
```

```nginx
# FieldX Production NGINX Configuration
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    # Performance
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss 
               application/rss+xml font/truetype font/opentype 
               application/vnd.ms-fontobject image/svg+xml;
    gzip_disable "msie6";

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    # Upstream backend
    upstream backend {
        server 127.0.0.1:5000;
        keepalive 32;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        listen [::]:80;
        server_name yourdomain.com www.yourdomain.com;
        
        # Let's Encrypt verification
        location /.well-known/acme-challenge/ {
            root /var/www/html;
        }
        
        # Redirect all other traffic to HTTPS
        location / {
            return 301 https://$host$request_uri;
        }
    }

    # Main HTTPS server
    server {
        listen 443 ssl http2;
        listen [::]:443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;

        # SSL Configuration
        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;
        
        # HSTS
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # Web Admin static files
        location / {
            root /var/www/html;
            index index.html;
            try_files $uri $uri/ /index.html;
            
            # Cache static assets
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }

        # API reverse proxy with rate limiting
        location /api {
            limit_req zone=api burst=20 nodelay;
            
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
            
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # Login endpoint with stricter rate limiting
        location /api/auth/login {
            limit_req zone=login burst=5 nodelay;
            
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Health check
        location /health {
            proxy_pass http://backend;
            access_log off;
        }

        # Block access to sensitive files
        location ~ /\. {
            deny all;
            access_log off;
            log_not_found off;
        }

        location ~ ~$ {
            deny all;
            access_log off;
            log_not_found off;
        }
    }
}
```

### 8.2 Deploy NGINX Configuration

```bash
# Backup existing configuration
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup

# Copy production configuration
sudo cp ~/fieldx-deploy/nginx/nginx.prod.conf /etc/nginx/nginx.conf

# Test configuration
sudo nginx -t

# Reload NGINX
sudo systemctl reload nginx

# Enable NGINX to start on boot
sudo systemctl enable nginx
```

---

## 9. Firewall and Security

### 9.1 UFW Configuration

```bash
# Enable UFW
sudo ufw enable

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (change port if different)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow specific application ports if needed
sudo ufw allow 3000/tcp  # For development
sudo ufw allow 5000/tcp  # Direct API access (disable in production)

# Check status
sudo ufw status verbose
```

### 9.2 Fail2Ban Configuration

```bash
# Configure Fail2Ban for SSH
sudo nano /etc/fail2ban/jail.local

[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10

# Start and enable Fail2Ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
sudo systemctl status fail2ban
```

### 9.3 System Hardening

```bash
# Disable unused network protocols
echo "install dccp /bin/true" | sudo tee -a /etc/modprobe.d/blacklist.conf
echo "install sctp /bin/true" | sudo tee -a /etc/modprobe.d/blacklist.conf
echo "install rds /bin/true" | sudo tee -a /etc/modprobe.d/blacklist.conf
echo "install tipc /bin/true" | sudo tee -a /etc/modprobe.d/blacklist.conf

# Set up automatic security updates
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Configure automatic updates
sudo nano /etc/apt/apt.conf.d/50unattended-upgrades

# Add:
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
    "${distro_id}ESMApps:${distro_codename}-apps-security";
    "${distro_id}ESM:${distro_codename}-infra-security";
};

# Enable automatic updates
echo 'Unattended-Upgrade::Automatic-Reboot "false";' | sudo tee -a /etc/apt/apt.conf.d/50unattended-upgrades
```

---

## 10. Testing and Monitoring

### 10.1 Application Testing

```bash
# Test API endpoints
curl -X GET https://yourdomain.com/health

# Test login endpoint
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@yourdomain.com","password":"yourpassword"}'

# Test database connection from Node.js
cd ~/fieldx-deploy/packages/server
node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/fieldx')
  .then(() => {
    console.log('Database connection successful');
    process.exit(0);
  })
  .catch(err => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });
"
```

### 10.2 Performance Monitoring

```bash
# Install monitoring tools
npm install -g lighthouse

# Run Lighthouse audit
lighthouse https://yourdomain.com --output html --output-path ~/fieldx-deploy/lighthouse-report.html

# Install server monitoring
sudo apt install -y iotop nethogs

# Create monitoring script
nano ~/fieldx-deploy/scripts/system-monitor.sh

#!/bin/bash
# System monitoring script
LOG_FILE=~/fieldx-deploy/logs/system-monitor.log
DATE=$(date '+%Y-%m-%d %H:%M:%S')

echo "[$DATE] System Status:" >> $LOG_FILE
echo "CPU Usage: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | awk -F'%' '{print $1}')" >> $LOG_FILE
echo "Memory Usage: $(free | grep Mem | awk '{printf("%.2f%%", $3/$2 * 100.0)}')" >> $LOG_FILE
echo "Disk Usage: $(df -h / | awk 'NR==2{printf "%s", $5}')" >> $LOG_FILE
echo "Database Status: $(systemctl is-active mongod)" >> $LOG_FILE
echo "NGINX Status: $(systemctl is-active nginx)" >> $LOG_FILE
echo "PM2 Status: $(pm2 jlist | jq -r '.[] | .pm2_env.status' 2>/dev/null || echo 'unknown')" >> $LOG_FILE
echo "---" >> $LOG_FILE

chmod +x ~/fieldx-deploy/scripts/system-monitor.sh
```

### 10.3 Log Management

```bash
# Setup log rotation
sudo nano /etc/logrotate.d/fieldx

/var/log/nginx/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 nginx nginx
    postrotate
        systemctl reload nginx
    endscript
}

/home/fieldx/fieldx-deploy/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 fieldx fieldx
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 10.4 Health Check Script

```bash
# Create comprehensive health check
nano ~/fieldx-deploy/scripts/health-check.sh

#!/bin/bash
# Comprehensive health check script

ERRORS=0
WARNINGS=0

echo "=== FieldX Health Check ==="
echo "Date: $(date)"
echo ""

# Check services
echo "1. Checking services..."
services=("mongod" "nginx" "pm2-root")
for service in "${services[@]}"; do
    if systemctl is-active --quiet $service; then
        echo "✓ $service is running"
    else
        echo "✗ $service is not running"
        ((ERRORS++))
    fi
done

# Check disk space
echo ""
echo "2. Checking disk space..."
disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $disk_usage -gt 80 ]; then
    echo "✗ Disk usage is high: ${disk_usage}%"
    ((WARNINGS++))
else
    echo "✓ Disk usage is normal: ${disk_usage}%"
fi

# Check memory usage
echo ""
echo "3. Checking memory usage..."
mem_usage=$(free | grep Mem | awk '{printf "%.1f", $3/$2 * 100.0}')
if (( $(echo "$mem_usage > 80" | bc -l) )); then
    echo "✗ Memory usage is high: ${mem_usage}%"
    ((WARNINGS++))
else
    echo "✓ Memory usage is normal: ${mem_usage}%"
fi

# Check API health
echo ""
echo "4. Checking API health..."
if curl -f -s https://yourdomain.com/health > /dev/null; then
    echo "✓ API is responding"
else
    echo "✗ API is not responding"
    ((ERRORS++))
fi

# Check SSL certificate
echo ""
echo "5. Checking SSL certificate..."
ssl_expiry=$(openssl s_client -servername yourdomain.com -connect yourdomain.com:443 2>/dev/null | openssl x509 -noout -enddate | cut -d= -f2)
ssl_expiry_epoch=$(date -d "$ssl_expiry" +%s)
current_epoch=$(date +%s)
days_until_expiry=$(( (ssl_expiry_epoch - current_epoch) / 86400 ))
if [ $days_until_expiry -lt 30 ]; then
    echo "✗ SSL certificate expires in $days_until_expiry days"
    ((WARNINGS++))
else
    echo "✓ SSL certificate is valid for $days_until_expiry days"
fi

# Summary
echo ""
echo "=== Health Check Summary ==="
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo "✓ All systems are healthy"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo "⚠ $WARNINGS warnings found"
    exit 1
else
    echo "✗ $ERRORS errors found"
    exit 2
fi

chmod +x ~/fieldx-deploy/scripts/health-check.sh
```

---

## 11. Troubleshooting

### 11.1 Common Issues and Solutions

#### Issue: NGINX 502 Bad Gateway
```bash
# Check backend service status
pm2 status
systemctl status nginx

# Check logs
tail -f /var/log/nginx/error.log
pm2 logs fieldx-api

# Check if backend is listening on correct port
netstat -tlnp | grep :5000

# Restart services
pm2 restart fieldx-api
sudo systemctl reload nginx
```

#### Issue: MongoDB Connection Failed
```bash
# Check MongoDB status
systemctl status mongod

# Check MongoDB logs
sudo journalctl -u mongod -f

# Test MongoDB connection
mongo --eval "db.adminCommand('ismaster')"

# Restart MongoDB if needed
sudo systemctl restart mongod
```

#### Issue: SSL Certificate Problems
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Test NGINX configuration
sudo nginx -t

# Check certificate chain
openssl s_client -servername yourdomain.com -connect yourdomain.com:443 -showcerts
```

#### Issue: High Memory Usage
```bash
# Check memory usage
free -h
pm2 monit

# Restart Node.js application to clear memory leaks
pm2 restart fieldx-api

# Check for memory leaks
pm2 logs fieldx-api --lines 100

# Optimize PM2 configuration
pm2 delete fieldx-api
pm2 start ecosystem.config.js --max-memory-restart 500M
```

#### Issue: Permission Denied Errors
```bash
# Fix file permissions
sudo chown -R fieldx:fieldx ~/fieldx-deploy
chmod -R 755 ~/fieldx-deploy
chmod -R 600 ~/fieldx-deploy/.env*

# Fix log permissions
sudo chown -R fieldx:fieldx ~/fieldx-deploy/logs
```

### 11.2 Log Analysis

```bash
# NGINX access logs
tail -f /var/log/nginx/access.log | grep -E "(4[0-9]{2}|5[0-9]{2})"

# NGINX error logs
tail -f /var/log/nginx/error.log

# Application logs
tail -f ~/fieldx-deploy/logs/app.log

# PM2 logs
pm2 logs fieldx-api --lines 100

# System logs
sudo journalctl -u mongod -f
sudo journalctl -u nginx -f
```

### 11.3 Performance Optimization

```bash
# MongoDB optimization
sudo nano /etc/mongod.conf

# Add to config:
# replication:
#   replSetName: fieldx-replica-set

# NGINX optimization
# Enable HTTP/2 and optimize worker processes
# Use gzip compression for static files
# Implement caching strategies

# Node.js optimization
# Enable clustering mode
# Use PM2 with multiple instances
# Implement rate limiting
```

### 11.4 Backup and Recovery

```bash
# Create recovery script
nano ~/fieldx-deploy/scripts/recovery.sh

#!/bin/bash
BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_file.gz>"
    exit 1
fi

echo "Stopping services..."
pm2 stop fieldx-api
sudo systemctl stop mongod

echo "Restoring database..."
mongorestore --archive=$BACKUP_FILE --gzip

echo "Starting services..."
sudo systemctl start mongod
pm2 start fieldx-api

echo "Recovery completed"

chmod +x ~/fieldx-deploy/scripts/recovery.sh
```

---

## 12. Maintenance and Updates

### 12.1 Update Script

```bash
# Create update script
nano ~/fieldx-deploy/scripts/update.sh

#!/bin/bash
echo "Starting FieldX update..."

# Pull latest code
cd ~/fieldx-deploy
git pull origin main

# Update dependencies
cd packages/server
npm install --production

# Rebuild frontend
cd ../web-admin
npm install
npm run build
cp -r dist/* ~/fieldx-deploy/nginx/html/

# Restart services
pm2 restart fieldx-api

echo "Update completed successfully"

chmod +x ~/fieldx-deploy/scripts/update.sh
```

### 12.2 Database Maintenance

```bash
# Create database maintenance script
nano ~/fieldx-deploy/scripts/db-maintenance.sh

#!/bin/bash
echo "Starting database maintenance..."

# Backup before maintenance
~/fieldx-deploy/scripts/backup-db.sh

# Connect to MongoDB and run maintenance
mongo fieldx << EOF
db.users.createIndex({email: 1}, {unique: true})
db.expenses.createIndex({userId: 1, createdAt: -1})
db.journeys.createIndex({userId: 1, createdAt: -1})
db.audit.createIndex({createdAt: -1})
db.runCommand({compact: 'users'})
db.runCommand({compact: 'expenses'})
db.runCommand({compact: 'journeys'})
db.runCommand({compact: 'audit'})
EOF

echo "Database maintenance completed"

chmod +x ~/fieldx-deploy/scripts/db-maintenance.sh
```

---

## Quick Start Checklist

- [ ] Server prepared with security setup
- [ ] All software installed (Node.js, MongoDB, Docker, NGINX)
- [ ] Environment variables configured
- [ ] Code deployed and built
- [ ] Database setup and secured
- [ ] Services configured with PM2/Docker
- [ ] Domain configured with SSL
- [ ] NGINX reverse proxy configured
- [ ] Firewall and security measures implemented
- [ ] Monitoring and logging setup
- [ ] Testing completed
- [ ] Backup and recovery procedures in place

---

## Final Notes

1. **Security First**: Always use strong passwords and keep your system updated
2. **Regular Backups**: Implement automated backups and test restoration procedures
3. **Monitor Logs**: Regularly check application and system logs
4. **Performance**: Monitor system resources and optimize as needed
5. **SSL Maintenance**: Set up automatic certificate renewal
6. **Updates**: Keep all dependencies and the system updated regularly

For support or issues, refer to the troubleshooting section or check the project documentation.

---

*Last Updated: November 2025*
*Version: 1.0*
*Compatible with: FieldX v1.0+*