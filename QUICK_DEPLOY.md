# FieldX VPS - Quick Deploy Reference

**VPS:** 72.61.227.176 | **User:** root | **Method:** PM2 + NGINX

---

## 🚀 One-Command Deploy (Copy & Paste)

### **Step 1: Connect**
```bash
ssh root@72.61.227.176
```

### **Step 2: Install Software**
```bash
apt update && apt upgrade -y && \
curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
apt install -y nodejs nginx git && \
npm install -g pm2 && \
mkdir -p /root/fieldx-deploy/{logs,uploads,backups}
```

### **Step 3: Upload Files (From Local Machine)**
```powershell
# Windows PowerShell
cd "C:\Users\Lenovo\Desktop\Project-1 - V2 (New)"
scp -r * root@72.61.227.176:/root/fieldx-deploy/
```

### **Step 4: Build & Configure (On VPS)**
```bash
cd /root/fieldx-deploy && \
cd packages/server && npm install --production && cd ../.. && \
cd packages/web-admin && npm install && npm run build && cd ../.. && \
cp .env.production packages/server/.env && \
nano packages/server/.env  # CHANGE JWT SECRETS!
```

### **Step 5: Setup NGINX**
```bash
cp /root/fieldx-deploy/nginx/nginx.prod.conf /etc/nginx/nginx.conf && \
mkdir -p /var/www/fieldx/web-admin && \
cp -r /root/fieldx-deploy/packages/web-admin/dist/* /var/www/fieldx/web-admin/ && \
nginx -t && \
systemctl restart nginx && \
systemctl enable nginx
```

### **Step 6: Start Backend**
```bash
cd /root/fieldx-deploy && \
cp deployment-files/ecosystem.config.js . && \
pm2 start ecosystem.config.js && \
pm2 save && \
pm2 startup
```

### **Step 7: Firewall**
```bash
ufw allow 22/tcp && \
ufw allow 80/tcp && \
ufw allow 443/tcp && \
ufw allow 5000/tcp && \
ufw --force enable
```

### **Step 8: Verify**
```bash
pm2 status && \
systemctl status nginx && \
curl http://localhost:5000/health && \
curl http://localhost/health
```

---

## ✅ Quick Checks

```bash
# All services status
pm2 status && systemctl status nginx && ufw status

# View logs
pm2 logs fieldx-api --lines 50

# Test endpoints
curl http://localhost:5000/health
curl http://72.61.227.176/health
```

---

## 🔧 Quick Commands

### **PM2**
```bash
pm2 status                    # Status
pm2 logs fieldx-api          # Logs
pm2 restart fieldx-api       # Restart
pm2 stop fieldx-api          # Stop
pm2 monit                    # Monitor
```

### **NGINX**
```bash
systemctl status nginx       # Status
systemctl restart nginx      # Restart
nginx -t                     # Test config
tail -f /var/log/nginx/error.log  # Logs
```

### **Firewall**
```bash
ufw status                   # Status
ufw allow 5000/tcp          # Allow port
ufw reload                   # Reload
```

---

## 🌐 URLs

- **Web Admin:** http://72.61.227.176/
- **API:** http://72.61.227.176/api/health
- **Backend:** http://72.61.227.176:5000/health

---

## ⚠️ IMPORTANT

**Before starting PM2, change JWT secrets:**
```bash
nano /root/fieldx-deploy/packages/server/.env

# Generate secrets:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🔄 Update App

```bash
cd /root/fieldx-deploy && \
pm2 stop fieldx-api && \
git pull origin main && \
cd packages/server && npm install --production && cd ../.. && \
cd packages/web-admin && npm install && npm run build && cd ../.. && \
cp -r packages/web-admin/dist/* /var/www/fieldx/web-admin/ && \
pm2 restart fieldx-api && \
systemctl reload nginx
```

---

## 🚨 Troubleshoot

```bash
# Backend issues
pm2 logs fieldx-api --lines 100
pm2 restart fieldx-api

# NGINX issues
nginx -t
systemctl restart nginx
tail -f /var/log/nginx/error.log

# Port check
netstat -tulpn | grep 5000
```

---

**Full Guide:** VPS_DEPLOYMENT_GUIDE.md  
**Checklist:** DEPLOYMENT_CHECKLIST.md  
**Summary:** DEPLOYMENT_SUMMARY.md

