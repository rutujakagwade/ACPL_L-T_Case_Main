# FieldX Deployment Files

This directory contains all the essential files and scripts needed to deploy the FieldX application to a Hostinger VPS. These files work together with the main deployment guide to provide a complete, automated deployment solution.

## 📁 Files Overview

### Configuration Templates
- **`.env.production.template`** - Production environment variables template
- **`ecosystem.config.js`** - PM2 process manager configuration
- **`docker-compose.prod.yml`** - Production Docker Compose configuration

### Deployment Scripts
- **`deploy-server-setup.sh`** - Automated server preparation and software installation
- **`health-check.sh`** - Comprehensive system and application health monitoring
- **`backup-script.sh`** - Automated backup for database, files, and configuration
- **`update-script.sh`** - Automated application update and deployment

## 🚀 Quick Start

### 1. Server Setup
Run the automated server setup script first:
```bash
chmod +x deployment-files/deploy-server-setup.sh
bash deployment-files/deploy-server-setup.sh
```

### 2. Environment Configuration
Copy and configure the environment template:
```bash
cp deployment-files/.env.production.template ~/fieldx-deploy/.env.production
nano ~/fieldx-deploy/.env.production
```

### 3. Application Deployment
Use the update script for initial deployment:
```bash
bash deployment-files/update-script.sh --type full --no-backup
```

## 📋 File Descriptions

### Configuration Templates

#### `.env.production.template`
Contains all necessary environment variables for production deployment:
- Database connection strings
- JWT secrets (must be changed!)
- API URLs and CORS settings
- Security configurations
- File upload limits
- Logging settings

**Usage:**
```bash
cp deployment-files/.env.production.template ~/fieldx-deploy/.env.production
# Edit the file with your specific values
nano ~/fieldx-deploy/.env.production
```

#### `ecosystem.config.js`
PM2 configuration for managing the Node.js application:
- Clustered mode for better performance
- Memory and restart limits
- Log file management
- Health monitoring
- Automatic restart scheduling

**Usage:**
```bash
cp deployment-files/ecosystem.config.js ~/fieldx-deploy/
cd ~/fieldx-deploy
pm2 start ecosystem.config.js
```

#### `docker-compose.prod.yml`
Complete Docker orchestration for the entire FieldX stack:
- MongoDB with persistent volumes
- Backend API server
- NGINX reverse proxy
- Health checks for all services
- Logging configuration
- Resource limits

**Usage:**
```bash
cp deployment-files/docker-compose.prod.yml ~/fieldx-deploy/
cd ~/fieldx-deploy
docker-compose -f docker-compose.prod.yml up -d
```

### Deployment Scripts

#### `deploy-server-setup.sh`
Comprehensive server preparation script that:
- Installs all required software (Node.js, MongoDB, Docker, NGINX)
- Configures firewall (UFW)
- Sets up Fail2Ban for security
- Creates proper directory structure
- Configures log rotation
- Sets up automatic security updates

**Features:**
- Checks for existing installations
- Provides colored output for easy monitoring
- Error handling and rollback support
- Safe to run multiple times

**Usage:**
```bash
chmod +x deployment-files/deploy-server-setup.sh
bash deployment-files/deploy-server-setup.sh
```

#### `health-check.sh`
Advanced monitoring script that checks:
- System resources (CPU, memory, disk)
- Service status (MongoDB, NGINX, PM2, Docker)
- Network connectivity and port listening
- Application health endpoints
- SSL certificate validity
- Log file analysis
- Security status (firewall, Fail2Ban)

**Features:**
- Colored output for easy reading
- Exit codes for automation (0=healthy, 1=warning, 2=error)
- Comprehensive reporting
- Can be run manually or scheduled via cron

**Usage:**
```bash
chmod +x deployment-files/health-check.sh
# Manual check
bash deployment-files/health-check.sh
# Check specific domain
bash deployment-files/health-check.sh yourdomain.com
# Automated monitoring
echo "0 * * * * /home/fieldx/deployment-files/health-check.sh >/dev/null 2>&1" | crontab -
```

#### `backup-script.sh`
Automated backup solution that creates:
- MongoDB database backups (compressed)
- Application files and uploads
- Configuration files
- Backup manifest with system information
- Automatic cleanup of old backups

**Features:**
- Multiple backup types (database, files, config)
- Disk space checking before backup
- Colored progress indicators
- Configurable retention periods
- Backup verification

**Usage:**
```bash
chmod +x deployment-files/backup-script.sh
# Full backup
bash deployment-files/backup-script.sh
# Backup with cleanup (keep last 7 days)
bash deployment-files/backup-script.sh --cleanup 7
# Selective backup
bash deployment-files/backup-script.sh --no-db --no-files
```

**Automated Backup:**
```bash
# Daily backup at 2 AM
echo "0 2 * * * /home/fieldx/deployment-files/backup-script.sh --cleanup 7" | crontab -
```

#### `update-script.sh`
Intelligent application update script that:
- Creates pre-update backups automatically
- Handles both PM2 and Docker deployments
- Updates code via Git or manual deployment
- Updates dependencies for all packages
- Rebuilds frontend application
- Runs database migrations
- Tests application health after update
- Provides detailed update reports

**Features:**
- Multiple update types (code, dependencies, full, docker)
- Pre-update backup creation
- Service management (stop/start/restart)
- Automatic dependency updates
- Frontend rebuilding
- Health verification
- Detailed logging

**Usage:**
```bash
chmod +x deployment-files/update-script.sh
# Full application update
bash deployment-files/update-script.sh --type full
# Code only update
bash deployment-files/update-script.sh --type code
# Dependencies only update
bash deployment-files/update-script.sh --type dependencies
# Update without backup
bash deployment-files/update-script.sh --type full --no-backup
```

## 🔧 Integration with Main Deployment Guide

These files are designed to work seamlessly with the main `FIELDX_HOSTINGER_DEPLOYMENT_GUIDE.md`:

1. **Server Setup Phase**: Use `deploy-server-setup.sh`
2. **Environment Configuration**: Use `.env.production.template`
3. **Service Configuration**: Use `ecosystem.config.js` or `docker-compose.prod.yml`
4. **Application Deployment**: Use `update-script.sh`
5. **Monitoring Setup**: Use `health-check.sh`
6. **Backup Configuration**: Use `backup-script.sh`

## 📊 Recommended File Permissions

Set appropriate permissions for all scripts:
```bash
chmod +x deployment-files/*.sh
chmod 600 deployment-files/.env.production.template
chmod 644 deployment-files/*.js
chmod 644 deployment-files/*.yml
```

## 🔄 Automation Setup

### Cron Jobs (Recommended)
Add these lines to your crontab (`crontab -e`):
```bash
# System health check every hour
0 * * * * /home/fieldx/deployment-files/health-check.sh >/dev/null 2>&1

# Daily backup at 2 AM, keep last 7 days
0 2 * * * /home/fieldx/fieldx-deploy/scripts/backup-script.sh --cleanup 7

# SSL certificate renewal check (twice daily)
0 12 * * * /usr/bin/certbot renew --quiet

# Weekly system update check
0 3 * * 0 sudo apt update && sudo apt list --upgradable
```

### PM2 Startup
Ensure PM2 starts on system boot:
```bash
pm2 startup
# Follow the instructions provided by PM2
pm2 save
```

## 🛠️ Customization

### Environment Variables
Edit `.env.production.template` to match your specific requirements:
- Database connection strings
- API URLs and domains
- Security keys and secrets
- File upload limits
- Email configuration

### Service Configuration
Modify `ecosystem.config.js` or `docker-compose.prod.yml` based on:
- Server resources (CPU cores, RAM)
- Expected traffic load
- Specific service requirements
- Port configurations

### Monitoring Thresholds
Adjust health check thresholds in `health-check.sh`:
- CPU load warnings
- Memory usage alerts
- Disk space warnings
- SSL certificate expiration warnings

## 📞 Support and Troubleshooting

### Script Issues
1. Check script permissions: `ls -la deployment-files/*.sh`
2. Review script logs in `~/fieldx-deploy/logs/`
3. Run scripts with debug output: `bash -x deployment-files/script-name.sh`

### Configuration Issues
1. Validate environment variables
2. Check file permissions
3. Verify service configurations
4. Test connectivity

### Common Problems
- **Permission denied**: Fix with `chmod +x` commands
- **Missing dependencies**: Install with server setup script
- **Service not starting**: Check logs and health status
- **Backup failures**: Verify disk space and permissions

## 📈 Best Practices

### Security
- Keep all secrets in environment files (never commit)
- Use strong passwords and JWT secrets
- Regular security updates
- Monitor access logs

### Performance
- Monitor resource usage regularly
- Optimize database indexes
- Use PM2 clustering for multiple CPU cores
- Implement proper caching

### Maintenance
- Regular backups (automated)
- Monitor application logs
- Keep system packages updated
- Check SSL certificate expiration

### Monitoring
- Set up automated health checks
- Monitor disk space usage
- Track application performance
- Alert on critical errors

## 🔗 Related Files

- **`FIELDX_HOSTINGER_DEPLOYMENT_GUIDE.md`** - Main comprehensive deployment guide
- **`FIELDX_QUICK_REFERENCE.md`** - Quick command reference
- **Main project files** - Application source code and configurations

---

## Version Information
- **Version**: 1.0
- **Last Updated**: November 2025
- **Compatible with**: FieldX v1.0+
- **Target Platform**: Hostinger VPS (Ubuntu 20.04/22.04)

For detailed deployment instructions, refer to the main `FIELDX_HOSTINGER_DEPLOYMENT_GUIDE.md` file.