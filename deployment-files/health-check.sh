#!/bin/bash

# FieldX Health Check Script
# Comprehensive health monitoring for the FieldX application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
ERRORS=0
WARNINGS=0
SERVICES_CHECKED=0

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
    ((WARNINGS++))
}

print_error() {
    echo -e "${RED}✗${NC} $1"
    ((ERRORS++))
}

print_header() {
    echo -e "\n${BLUE}=== $1 ===${NC}"
}

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to get system load
get_load() {
    uptime | awk -F'load average:' '{ print $2 }' | awk '{ print $1 }' | sed 's/,//'
}

# Function to get memory usage percentage
get_memory_usage() {
    free | grep Mem | awk '{printf("%.1f", $3/$2 * 100.0)}'
}

# Function to get disk usage
get_disk_usage() {
    df / | awk 'NR==2 {print $5}' | sed 's/%//'
}

# Start health check
echo -e "${BLUE}=== FieldX System Health Check ===${NC}"
echo "Date: $(date)"
echo "Server: $(hostname)"
echo "Uptime: $(uptime -p)"

# 1. System Resources
print_header "System Resources"

# CPU Load
load=$(get_load)
load_int=$(echo "$load" | cut -d. -f1)
if [ "$load_int" -gt 4 ]; then
    print_error "High CPU load: $load"
else
    print_status "CPU load: $load"
fi

# Memory Usage
mem_usage=$(get_memory_usage)
mem_int=$(echo "$mem_usage" | cut -d. -f1)
if [ "$mem_int" -gt 90 ]; then
    print_error "High memory usage: ${mem_usage}%"
elif [ "$mem_int" -gt 80 ]; then
    print_warning "Memory usage: ${mem_usage}%"
else
    print_status "Memory usage: ${mem_usage}%"
fi

# Disk Usage
disk_usage=$(get_disk_usage)
if [ "$disk_usage" -gt 90 ]; then
    print_error "Disk usage critical: ${disk_usage}%"
elif [ "$disk_usage" -gt 80 ]; then
    print_warning "Disk usage high: ${disk_usage}%"
else
    print_status "Disk usage: ${disk_usage}%"
fi

# 2. System Services
print_header "System Services"

# Check critical services
services=("mongod" "nginx" "docker" "fail2ban")
for service in "${services[@]}"; do
    ((SERVICES_CHECKED++))
    if systemctl is-active --quiet "$service" 2>/dev/null; then
        print_status "$service is running"
    else
        print_error "$service is not running"
    fi
done

# Check PM2
if command_exists pm2; then
    ((SERVICES_CHECKED++))
    pm2_status=$(pm2 jlist 2>/dev/null | jq -r '.[0].pm2_env.status' 2>/dev/null || echo "unknown")
    if [ "$pm2_status" = "online" ]; then
        print_status "PM2 application is running"
        # Show PM2 status
        echo "  PM2 Apps: $(pm2 list | grep -c online) online"
        echo "  CPU: $(pm2 monit -j 2>/dev/null | jq -r '.[0].cpu' 2>/dev/null || echo 'N/A')%"
        echo "  Memory: $(pm2 monit -j 2>/dev/null | jq -r '.[0].memory' 2>/dev/null | awk '{print $1/1024/1024}' | head -c 5)MB"
    else
        print_error "PM2 application status: $pm2_status"
    fi
else
    print_warning "PM2 is not installed"
fi

# 3. Network Connectivity
print_header "Network Connectivity"

# Check if port 80 is open
if netstat -tuln 2>/dev/null | grep -q ":80 "; then
    print_status "Port 80 (HTTP) is listening"
else
    print_error "Port 80 (HTTP) is not listening"
fi

# Check if port 443 is open
if netstat -tuln 2>/dev/null | grep -q ":443 "; then
    print_status "Port 443 (HTTPS) is listening"
else
    print_warning "Port 443 (HTTPS) is not listening"
fi

# Check if port 5000 is open (API)
if netstat -tuln 2>/dev/null | grep -q ":5000 "; then
    print_status "Port 5000 (API) is listening"
else
    print_warning "Port 5000 (API) is not listening"
fi

# 4. Application Health
print_header "Application Health"

# Test API health endpoint
if command_exists curl; then
    if curl -f -s --max-time 10 http://localhost/health >/dev/null 2>&1; then
        print_status "API health endpoint responding"
    elif curl -f -s --max-time 10 http://localhost:5000/health >/dev/null 2>&1; then
        print_status "API health endpoint responding on port 5000"
    else
        print_error "API health endpoint not responding"
    fi
    
    # Test login endpoint (basic check)
    if curl -f -s --max-time 10 http://localhost/api/auth/test >/dev/null 2>&1; then
        print_status "API endpoints accessible"
    else
        print_warning "Some API endpoints may not be accessible"
    fi
else
    print_warning "curl not available for API testing"
fi

# 5. Database Connectivity
print_header "Database Health"

if command_exists mongo; then
    if mongo --eval "db.adminCommand('ismaster')" --quiet >/dev/null 2>&1; then
        print_status "MongoDB is responding"
        # Check database stats
        db_stats=$(mongo fieldx --eval "db.stats()" --quiet 2>/dev/null | grep "objects" | head -1 | awk '{print $3}')
        if [ -n "$db_stats" ]; then
            echo "  Database objects: $db_stats"
        fi
    else
        print_error "MongoDB is not responding"
    fi
else
    print_warning "mongo client not available"
fi

# 6. SSL Certificate Check
print_header "SSL Certificate"

if command_exists openssl; then
    domain=${1:-"yourdomain.com"}
    ssl_expiry=$(echo | openssl s_client -servername "$domain" -connect "$domain":443 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
    if [ -n "$ssl_expiry" ]; then
        ssl_expiry_epoch=$(date -d "$ssl_expiry" +%s)
        current_epoch=$(date +%s)
        days_until_expiry=$(( (ssl_expiry_epoch - current_epoch) / 86400 ))
        if [ $days_until_expiry -lt 7 ]; then
            print_error "SSL certificate expires in $days_until_expiry days"
        elif [ $days_until_expiry -lt 30 ]; then
            print_warning "SSL certificate expires in $days_until_expiry days"
        else
            print_status "SSL certificate valid for $days_until_expiry days"
        fi
    else
        print_warning "SSL certificate check failed"
    fi
else
    print_warning "openssl not available for SSL checking"
fi

# 7. Log File Analysis
print_header "Log Analysis"

# Check for recent errors in logs
if [ -f "/var/log/nginx/error.log" ]; then
    recent_errors=$(tail -100 /var/log/nginx/error.log | grep -c "$(date '+%Y-%m-%d')" || echo "0")
    if [ "$recent_errors" -gt 10 ]; then
        print_warning "Recent NGINX errors: $recent_errors"
    else
        print_status "NGINX log status: normal"
    fi
fi

if [ -f "$HOME/fieldx-deploy/logs/app.log" ]; then
    recent_errors=$(tail -100 "$HOME/fieldx-deploy/logs/app.log" | grep -c "ERROR" || echo "0")
    if [ "$recent_errors" -gt 5 ]; then
        print_warning "Recent application errors: $recent_errors"
    else
        print_status "Application log status: normal"
    fi
fi

# 8. Security Checks
print_header "Security Status"

# Check fail2ban status
if systemctl is-active --quiet fail2ban; then
    banned_ips=$(sudo fail2ban-client status 2>/dev/null | grep "Banned IP" | wc -l || echo "0")
    print_status "Fail2Ban is active (banned IPs: $banned_ips)"
else
    print_warning "Fail2Ban is not running"
fi

# Check UFW status
ufw_status=$(sudo ufw status | head -1 | awk '{print $2}')
if [ "$ufw_status" = "active" ]; then
    print_status "UFW firewall is active"
else
    print_warning "UFW firewall is not active"
fi

# Summary
print_header "Health Check Summary"
echo "Services checked: $SERVICES_CHECKED"
echo -e "${RED}Errors: $ERRORS${NC}"
echo -e "${YELLOW}Warnings: $WARNINGS${NC}"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All systems are healthy${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ System is operational with $WARNINGS warnings${NC}"
    exit 1
else
    echo -e "${RED}✗ System has $ERRORS errors that need attention${NC}"
    exit 2
fi