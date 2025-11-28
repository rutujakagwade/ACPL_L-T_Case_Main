# FieldX Hostinger VPS - Quick Reference Guide

## 📋 Essential Commands

### Server Management
```bash
# System information
uptime && free -h && df -h

# Service status
systemctl status nginx mongod fail2ban
pm2 status

# Restart services
sudo systemctl restart nginx mongod
pm2 restart fieldx-api

# View logs
tail -f /var/log/nginx/error.log
pm2 logs fieldx-api
sudo journalctl -u mongod -f
```

### Application Management
```bash
# Start/Stop/Restart application
pm2 start ecosystem.config.js
pm2 stop fieldx-api
pm2 restart fieldx-api

# Monitor application
pm2 monit
pm2 list
pm2 show fieldx-api

# PM2 cleanup
pm2 delete all
pm2 startup
pm2 save
```

### Docker Management
```bash
# Docker Compose
cd ~/fieldx-deploy
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml logs -f
docker-compose -f docker-compose.prod.yml ps

# Docker images
docker images
docker system prune -f
```

### Database Operations
```bash
# MongoDB operations
mongo fieldx --eval "db.users.find().limit(5)"
mongo fieldx --eval "db.users.count()"
mongodump --uri="mongodb://localhost:27017/fieldx" --archive=backup.gz --gzip
mongorestore --archive=backup.gz --gzip

# Database user creation
mongo
use fieldx
db.createUser({
  user: "fieldxuser",
  pwd: "secure_password",
  roles: [{ role: "readWrite", db: "fieldx" }]
})
```

## 🔧 Configuration Files

### Environment Variables
```bash
# Location: ~/fieldx-deploy/.env.production
# Key variables to set:
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/fieldx
JWT_SECRET=your_secure_secret_min_32_chars
FRONTEND_URL=https://yourdomain.com
API_URL=https://yourdomain.com/api
```

### NGINX Configuration
```bash
# Main config: /etc/nginx/nginx.conf
# FieldX config: ~/fieldx-deploy/nginx/nginx.prod.conf
# Test config: sudo nginx -t
# Reload: sudo systemctl reload nginx
```

### PM2 Configuration
```bash
# Ecosystem file: ~/fieldx-deploy/ecosystem.config.js
# Log files:
# - ./logs/pm2-combined.log
# - ./logs/pm2-out.log
# - ./logs/pm2-error.log
```

## 🚀 Deployment Commands

### Initial Deployment
```bash
# 1. Server setup
bash deployment-files/deploy-server-setup.sh

# 2. Copy project files
cp -r fieldx-project/* ~/fieldx-deploy/

# 3. Configure environment
cp deployment-files/.env.production.template ~/fieldx-deploy/.env.production
nano ~/fieldx-deploy/.env.production

# 4. Build and deploy
cd ~/fieldx-deploy
npm run build  # For frontend
pm2 start ecosystem.config.js

# 5. Configure NGINX
sudo cp nginx/nginx.prod.conf /etc/nginx/nginx.conf
sudo nginx -t
sudo systemctl reload nginx

# 6. SSL setup
sudo certbot --nginx -d yourdomain.com
```

### Quick Updates
```bash
# Using update script
bash deployment-files/update-script.sh --type full

# Manual update
cd ~/fieldx-deploy
git pull origin main
cd packages/server && npm install --production
cd ../web-admin && npm install && npm run build
pm2 restart fieldx-api
```

## 🗂️ File Locations

### Application Files
```
~/fieldx-deploy/
├── packages/server/          # Backend API
├── packages/web-admin/       # Frontend React app
├── nginx/html/              # Built frontend files
├── uploads/                 # User uploaded files
├── logs/                    # Application logs
├── backups/                 # Database backups
└── data/                    # MongoDB data
```

### Configuration
```
~/fieldx-deploy/
├── .env.production          # Environment variables
├── ecosystem.config.js      # PM2 configuration
├── docker-compose.prod.yml  # Docker configuration
└── nginx/nginx.prod.conf    # NGINX configuration
```

### System Configuration
```
/etc/nginx/nginx.conf        # NGINX main config
/etc/letsencrypt/           # SSL certificates
/etc/fail2ban/jail.local    # Fail2Ban config
/var/log/nginx/             # NGINX logs
~/.pm2/                     # PM2 configuration
```

## 🔒 Security Checklist

### Initial Security Setup
- [ ] Create non-root user
- [ ] Configure SSH keys
- [ ] Set up UFW firewall
- [ ] Configure Fail2Ban
- [ ] Disable root SSH login
- [ ] Set strong passwords
- [ ] Enable automatic updates

### Security Commands
```bash
# Firewall status
sudo ufw status verbose

# Fail2Ban status
sudo fail2ban-client status

# SSH access logs
sudo tail -f /var/log/auth.log

# SSL certificate check
openssl s_client -servername yourdomain.com -connect yourdomain.com:443 -showcerts
```

## 📊 Monitoring Commands

### System Monitoring
```bash
# System resources
htop
iotop
nethogs
df -h
free -h

# Process monitoring
pm2 monit
pm2 list
pm2 show fieldx-api

# Log monitoring
tail -f ~/fieldx-deploy/logs/app.log
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Health Checks
```bash
# Run health check script
bash deployment-files/health-check.sh

# API health test
curl -X GET http://localhost/health
curl -X GET https://yourdomain.com/health

# Database connectivity
mongo --eval "db.adminCommand('ismaster')"
```

## 💾 Backup & Recovery

### Backup Commands
```bash
# Create backup
bash deployment-files/backup-script.sh

# Backup with cleanup
bash deployment-files/backup-script.sh --cleanup 7

# Manual backup
mongodump --uri="mongodb://localhost:27017/fieldx" --archive=backup.gz --gzip

# View backups
ls -la ~/fieldx-deploy/backups/
```

### Recovery Commands
```bash
# Restore database
mongorestore --archive=backup.gz --gzip

# Restore files
tar -xzf files_backup.tar.gz -C /

# Check backup integrity
file ~/fieldx-deploy/backups/fieldx_db_backup_*.gz
```

## 🔧 Troubleshooting Commands

### Common Issues
```bash
# Check service status
systemctl status nginx mongod docker
pm2 status

# Check logs
tail -f /var/log/nginx/error.log
pm2 logs fieldx-api --lines 50
sudo journalctl -u mongod --lines=50

# Check disk space
df -h
du -sh ~/fieldx-deploy/

# Check memory usage
free -h
pm2 show fieldx-api

# Test connectivity
curl -I http://localhost
curl -I https://yourdomain.com
netstat -tlnp | grep :5000
```

### Permission Issues
```bash
# Fix file permissions
sudo chown -R fieldx:fieldx ~/fieldx-deploy
chmod -R 755 ~/fieldx-deploy
chmod -R 600 ~/fieldx-deploy/.env*

# Fix log permissions
sudo chown -R fieldx:fieldx ~/fieldx-deploy/logs
```

## 🔄 Maintenance Commands

### Regular Maintenance
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Clean system
sudo apt autoremove -y
docker system prune -f

# Update Node.js packages
npm update -g
pm2 update

# Rotate logs
sudo logrotate -f /etc/logrotate.conf

# Check SSL renewal
sudo certbot renew --dry-run
```

### Automated Tasks (Cron)
```bash
# Edit crontab
crontab -e

# Add these lines:
# Daily backup at 2 AM
0 2 * * * /home/fieldx/fieldx-deploy/scripts/backup-script.sh

# Health check every hour
0 * * * * /home/fieldx/fieldx-deploy/scripts/health-check.sh >/dev/null 2>&1

# SSL renewal check (twice daily)
0 12 * * * /usr/bin/certbot renew --quiet

# System update check (weekly)
0 3 * * 0 sudo apt update && sudo apt list --upgradable
```

## 📞 Emergency Commands

### Stop Everything
```bash
# Stop all services quickly
pm2 stop all
docker-compose -f ~/fieldx-deploy/docker-compose.prod.yml stop
sudo systemctl stop nginx
sudo systemctl stop mongod
```

### Quick Recovery
```bash
# Restart everything
sudo systemctl start mongod
pm2 restart all
sudo systemctl start nginx

# Or use Docker
docker-compose -f ~/fieldx-deploy/docker-compose.prod.yml restart
```

### Emergency Logs
```bash
# Check what's happening
sudo tail -f /var/log/syslog
sudo tail -f /var/log/auth.log
dmesg | tail -20
```

## 🎯 Performance Optimization

### NGINX Optimization
```bash
# Test NGINX performance
ab -n 1000 -c 10 https://yourdomain.com/
curl -w "@curl-format.txt" -o /dev/null -s http://localhost

# Check NGINX status
sudo nginx -t
sudo nginx -s reload
```

### Database Optimization
```bash
# MongoDB performance
mongo fieldx --eval "db.stats()"
mongo fieldx --eval "db.users.getIndexes()"

# Add indexes (examples)
mongo fieldx --eval "db.users.createIndex({email: 1}, {unique: true})"
mongo fieldx --eval "db.expenses.createIndex({userId: 1, createdAt: -1})"
```

## 📋 Pre-Deployment Checklist

### Before First Deployment
- [ ] Server prepared with security setup
- [ ] Domain DNS configured
- [ ] Environment variables prepared
- [ ] SSL certificate ready (or Let's Encrypt setup)
- [ ] Database credentials available
- [ ] Application code tested locally

### After Deployment
- [ ] All services running
- [ ] SSL certificate active
- [ ] Health checks passing
- [ ] Backup system configured
- [ ] Monitoring setup
- [ ] Domain accessible
- [ ] API endpoints responding

---

**Quick Command Reference:**
- **Status Check**: `bash deployment-files/health-check.sh`
- **Create Backup**: `bash deployment-files/backup-script.sh`
- **Update App**: `bash deployment-files/update-script.sh --type full`
- **View Logs**: `pm2 logs fieldx-api`
- **Restart App**: `pm2 restart fieldx-api`
- **Check Services**: `systemctl status nginx mongod docker`

*Last Updated: November 2025*