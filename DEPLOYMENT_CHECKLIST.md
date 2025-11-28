# FieldX VPS Deployment Checklist

**VPS IP:** 72.61.227.176  
**Date:** November 26, 2024

---

## ✅ Pre-Deployment Verification (COMPLETED)

### **Configuration Files**
- [x] `.env.production` created with VPS settings
- [x] `deployment-files/ecosystem.config.js` updated for VPS
- [x] `nginx/nginx.prod.conf` created for production
- [x] All API URLs updated to `http://72.61.227.176:5000/api`

### **Application Files**
- [x] `packages/web-admin/.env` - VPS IP configured
- [x] `packages/mobile/.env` - VPS IP configured  
- [x] `packages/android-admin/.env` - VPS IP configured
- [x] `packages/server/.env` - Development config ready

### **Docker Files (Not Used - Using PM2)**
- [x] `docker-compose.yml` - Available but not using
- [x] `Dockerfile` - Available but not using
- [x] Using PM2 instead for better control

---

## 📋 Deployment Steps

### **Phase 1: VPS Setup**
- [ ] Connect to VPS: `ssh root@72.61.227.176`
- [ ] Update system: `apt update && apt upgrade -y`
- [ ] Install Node.js 18.x
- [ ] Install PM2 globally
- [ ] Install NGINX
- [ ] Install Git (optional)
- [ ] Create project directory: `/root/fieldx-deploy`

### **Phase 2: Upload Files**
- [ ] Upload project files to VPS (SCP/WinSCP/Git)
- [ ] Verify all files uploaded correctly
- [ ] Check file permissions

### **Phase 3: Install Dependencies**
- [ ] Install server dependencies: `cd packages/server && npm install --production`
- [ ] Install web-admin dependencies: `cd packages/web-admin && npm install`
- [ ] Build web-admin: `npm run build`

### **Phase 4: Configure Environment**
- [ ] Copy `.env.production` to `packages/server/.env`
- [ ] Generate secure JWT secrets
- [ ] Update JWT_SECRET in .env
- [ ] Update JWT_REFRESH_SECRET in .env
- [ ] Verify MongoDB connection string

### **Phase 5: Configure NGINX**
- [ ] Copy `nginx/nginx.prod.conf` to `/etc/nginx/nginx.conf`
- [ ] Create web-admin directory: `/var/www/fieldx/web-admin`
- [ ] Copy built files to NGINX directory
- [ ] Test NGINX config: `nginx -t`
- [ ] Restart NGINX: `systemctl restart nginx`
- [ ] Enable NGINX on boot: `systemctl enable nginx`

### **Phase 6: Start Backend**
- [ ] Copy `ecosystem.config.js` to project root
- [ ] Start with PM2: `pm2 start ecosystem.config.js`
- [ ] Save PM2 process list: `pm2 save`
- [ ] Setup PM2 startup: `pm2 startup`
- [ ] Verify PM2 status: `pm2 status`

### **Phase 7: Configure Firewall**
- [ ] Allow SSH: `ufw allow 22/tcp`
- [ ] Allow HTTP: `ufw allow 80/tcp`
- [ ] Allow HTTPS: `ufw allow 443/tcp`
- [ ] Allow backend port: `ufw allow 5000/tcp`
- [ ] Enable firewall: `ufw enable`

### **Phase 8: Verification**
- [ ] Test backend health: `curl http://localhost:5000/health`
- [ ] Test NGINX: `curl http://localhost/health`
- [ ] Test from browser: `http://72.61.227.176/`
- [ ] Test API: `http://72.61.227.176/api/health`
- [ ] Check PM2 logs: `pm2 logs fieldx-api`
- [ ] Check NGINX logs: `tail -f /var/log/nginx/access.log`

---

## 🔍 Post-Deployment Checks

### **Service Status**
```bash
pm2 status                    # Should show fieldx-api running
systemctl status nginx        # Should show active (running)
ufw status                    # Should show active
```

### **Connectivity Tests**
```bash
# From VPS
curl http://localhost:5000/health
curl http://localhost/health
curl http://localhost/api/health

# From browser
http://72.61.227.176/
http://72.61.227.176:5000/health
http://72.61.227.176/api/health
```

### **Log Checks**
```bash
pm2 logs fieldx-api --lines 50
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## 🎯 Optional Enhancements

### **Security**
- [ ] Change root password
- [ ] Create non-root user
- [ ] Setup SSH key authentication
- [ ] Install Fail2Ban
- [ ] Disable password authentication

### **Performance**
- [ ] Adjust PM2 instances based on CPU cores
- [ ] Enable NGINX caching
- [ ] Setup HTTP/2 (requires SSL)

### **Monitoring**
- [ ] Setup automated backups (cron job)
- [ ] Setup health check monitoring (cron job)
- [ ] Configure log rotation
- [ ] Setup uptime monitoring

### **Domain & SSL**
- [ ] Point domain to VPS IP
- [ ] Update NGINX server_name
- [ ] Install SSL certificate with Certbot
- [ ] Setup auto-renewal

---

## 📊 Important URLs

### **Production URLs**
- Web Admin: http://72.61.227.176/
- Backend API: http://72.61.227.176:5000/api
- Health Check: http://72.61.227.176/health
- Direct Backend: http://72.61.227.176:5000/health

### **SSH Access**
```bash
ssh root@72.61.227.176
```

---

## 🚨 Troubleshooting Quick Reference

### **Backend Issues**
```bash
pm2 logs fieldx-api --lines 100
pm2 restart fieldx-api
netstat -tulpn | grep 5000
```

### **NGINX Issues**
```bash
nginx -t
systemctl restart nginx
tail -f /var/log/nginx/error.log
```

### **Firewall Issues**
```bash
ufw status
ufw allow 5000/tcp
ufw reload
```

---

## 📝 Notes

### **Important Paths**
- Project Directory: `/root/fieldx-deploy`
- Web Admin Files: `/var/www/fieldx/web-admin`
- NGINX Config: `/etc/nginx/nginx.conf`
- PM2 Config: `/root/fieldx-deploy/ecosystem.config.js`
- Environment File: `/root/fieldx-deploy/packages/server/.env`
- Logs: `/root/fieldx-deploy/logs/`

### **Important Commands**
```bash
# PM2
pm2 status
pm2 logs fieldx-api
pm2 restart fieldx-api
pm2 save

# NGINX
systemctl status nginx
systemctl restart nginx
nginx -t

# Firewall
ufw status
ufw enable
```

---

## ✅ Deployment Status

- **Pre-Deployment:** ✅ COMPLETE
- **VPS Setup:** ⏳ PENDING
- **File Upload:** ⏳ PENDING
- **Dependencies:** ⏳ PENDING
- **Configuration:** ⏳ PENDING
- **Services:** ⏳ PENDING
- **Verification:** ⏳ PENDING

---

**Ready to Deploy!** Follow the steps in `VPS_DEPLOYMENT_GUIDE.md`

