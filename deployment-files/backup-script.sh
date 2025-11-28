#!/bin/bash

# FieldX Backup Script
# Automated backup for database, uploads, and configuration

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
BACKUP_DIR="$HOME/fieldx-deploy/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_BACKUP_FILE="$BACKUP_DIR/fieldx_db_backup_$DATE.gz"
FILES_BACKUP_FILE="$BACKUP_DIR/fieldx_files_backup_$DATE.tar.gz"
CONFIG_BACKUP_FILE="$BACKUP_DIR/fieldx_config_backup_$DATE.tar.gz"
LOG_FILE="$BACKUP_DIR/backup.log"

# Ensure backup directory exists
mkdir -p "$BACKUP_DIR"

# Function to log messages
log_message() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Function to print status
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
    log_message "INFO: $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
    log_message "WARNING: $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
    log_message "ERROR: $1"
}

# Function to cleanup old backups
cleanup_old_backups() {
    local days=${1:-7}
    print_status "Cleaning up backups older than $days days..."
    
    # Database backups
    find "$BACKUP_DIR" -name "fieldx_db_backup_*.gz" -mtime +$days -delete 2>/dev/null || true
    
    # File backups
    find "$BACKUP_DIR" -name "fieldx_files_backup_*.tar.gz" -mtime +$days -delete 2>/dev/null || true
    
    # Config backups
    find "$BACKUP_DIR" -name "fieldx_config_backup_*.tar.gz" -mtime +$days -delete 2>/dev/null || true
    
    # Log files (keep last 30 days)
    find "$BACKUP_DIR" -name "backup.log" -mtime +30 -delete 2>/dev/null || true
    
    print_status "Cleanup completed"
}

# Function to check disk space
check_disk_space() {
    local required_mb=100  # Require at least 100MB free space
    local available_kb=$(df "$BACKUP_DIR" | awk 'NR==2 {print $4}')
    local available_mb=$((available_kb / 1024))
    
    if [ $available_mb -lt $required_mb ]; then
        print_error "Insufficient disk space. Available: ${available_mb}MB, Required: ${required_mb}MB"
        return 1
    fi
    
    print_status "Disk space check: ${available_mb}MB available"
    return 0
}

# Function to backup MongoDB
backup_database() {
    print_status "Starting database backup..."
    
    # Check if MongoDB is running
    if ! systemctl is-active --quiet mongod; then
        print_warning "MongoDB is not running, attempting to start..."
        sudo systemctl start mongod
        sleep 5
    fi
    
    # Check if mongodump is available
    if ! command -v mongodump >/dev/null 2>&1; then
        print_error "mongodump is not available"
        return 1
    fi
    
    # Determine MongoDB connection string
    local mongo_uri=""
    if [ -f "$HOME/fieldx-deploy/.env.production" ]; then
        source "$HOME/fieldx-deploy/.env.production"
        if [ -n "$MONGODB_URI" ]; then
            mongo_uri="$MONGODB_URI"
        fi
    fi
    
    # If no URI found, use default local connection
    if [ -z "$mongo_uri" ]; then
        mongo_uri="mongodb://localhost:27017/fieldx"
    fi
    
    # Perform backup
    if mongodump --uri="$mongo_uri" --archive="$DB_BACKUP_FILE" --gzip 2>/dev/null; then
        local backup_size=$(du -h "$DB_BACKUP_FILE" | cut -f1)
        print_status "Database backup completed: $DB_BACKUP_FILE ($backup_size)"
        return 0
    else
        print_error "Database backup failed"
        return 1
    fi
}

# Function to backup application files
backup_files() {
    print_status "Starting files backup..."
    
    local files_to_backup=()
    
    # Add uploads directory if exists
    if [ -d "$HOME/fieldx-deploy/uploads" ]; then
        files_to_backup+=("$HOME/fieldx-deploy/uploads")
    fi
    
    # Add logs directory if exists
    if [ -d "$HOME/fieldx-deploy/logs" ]; then
        files_to_backup+=("$HOME/fieldx-deploy/logs")
    fi
    
    # Add built frontend if exists
    if [ -d "$HOME/fieldx-deploy/nginx/html" ]; then
        files_to_backup+=("$HOME/fieldx-deploy/nginx/html")
    fi
    
    if [ ${#files_to_backup[@]} -eq 0 ]; then
        print_warning "No application files found to backup"
        return 0
    fi
    
    # Create tar archive
    if tar -czf "$FILES_BACKUP_FILE" "${files_to_backup[@]}" 2>/dev/null; then
        local backup_size=$(du -h "$FILES_BACKUP_FILE" | cut -f1)
        print_status "Files backup completed: $FILES_BACKUP_FILE ($backup_size)"
        return 0
    else
        print_error "Files backup failed"
        return 1
    fi
}

# Function to backup configuration
backup_config() {
    print_status "Starting configuration backup..."
    
    local config_files=()
    
    # Add environment files
    if [ -f "$HOME/fieldx-deploy/.env.production" ]; then
        config_files+=("$HOME/fieldx-deploy/.env.production")
    fi
    
    # Add PM2 ecosystem config
    if [ -f "$HOME/fieldx-deploy/ecosystem.config.js" ]; then
        config_files+=("$HOME/fieldx-deploy/ecosystem.config.js")
    fi
    
    # Add docker-compose file
    if [ -f "$HOME/fieldx-deploy/docker-compose.prod.yml" ]; then
        config_files+=("$HOME/fieldx-deploy/docker-compose.prod.yml")
    fi
    
    # Add NGINX configuration
    if [ -f "$HOME/fieldx-deploy/nginx/nginx.prod.conf" ]; then
        config_files+=("$HOME/fieldx-deploy/nginx/nginx.prod.conf")
    fi
    
    # Add SSL certificates directory if exists
    if [ -d "$HOME/fieldx-deploy/ssl" ]; then
        config_files+=("$HOME/fieldx-deploy/ssl")
    fi
    
    if [ ${#config_files[@]} -eq 0 ]; then
        print_warning "No configuration files found to backup"
        return 0
    fi
    
    # Create tar archive
    if tar -czf "$CONFIG_BACKUP_FILE" "${config_files[@]}" 2>/dev/null; then
        local backup_size=$(du -h "$CONFIG_BACKUP_FILE" | cut -f1)
        print_status "Configuration backup completed: $CONFIG_BACKUP_FILE ($backup_size)"
        return 0
    else
        print_error "Configuration backup failed"
        return 1
    fi
}

# Function to create backup manifest
create_manifest() {
    local manifest_file="$BACKUP_DIR/backup_manifest_$DATE.txt"
    
    cat > "$manifest_file" << EOF
FieldX Backup Manifest
=====================
Date: $(date)
Hostname: $(hostname)
User: $(whoami)

Backup Files:
- Database: $DB_BACKUP_FILE
- Files: $FILES_BACKUP_FILE
- Configuration: $CONFIG_BACKUP_FILE

Backup Sizes:
$(ls -lh "$BACKUP_DIR"/*backup*$DATE* 2>/dev/null | awk '{print $9 ": " $5}')

System Information:
- OS: $(lsb_release -d 2>/dev/null | cut -f2 || uname -s)
- Kernel: $(uname -r)
- Uptime: $(uptime -p)
- Memory: $(free -h | grep Mem | awk '{print $2}')
- Disk: $(df -h $HOME | tail -1 | awk '{print $4}')

Application Status:
- Node.js: $(node --version 2>/dev/null || echo "Not installed")
- MongoDB: $(mongod --version 2>/dev/null | head -1 || echo "Not installed")
- Docker: $(docker --version 2>/dev/null || echo "Not installed")
- PM2: $(pm2 --version 2>/dev/null || echo "Not installed")

Total backup size: $(du -sh "$BACKUP_DIR"/*backup*$DATE* 2>/dev/null | awk '{sum += $1} END {print sum " (" sum/1024/1024 " GB)"}')
EOF
    
    print_status "Backup manifest created: $manifest_file"
}

# Main backup function
main() {
    print_status "Starting FieldX backup process..."
    
    # Check command line arguments
    local cleanup_days=0
    while [[ $# -gt 0 ]]; do
        case $1 in
            --cleanup)
                cleanup_days="$2"
                shift 2
                ;;
            --no-db)
                NO_DB=1
                shift
                ;;
            --no-files)
                NO_FILES=1
                shift
                ;;
            --no-config)
                NO_CONFIG=1
                shift
                ;;
            *)
                shift
                ;;
        esac
    done
    
    # Check disk space
    if ! check_disk_space; then
        exit 1
    fi
    
    # Initialize success flags
    DB_SUCCESS=0
    FILES_SUCCESS=0
    CONFIG_SUCCESS=0
    
    # Perform backups
    if [ -z "$NO_DB" ]; then
        if backup_database; then
            DB_SUCCESS=1
        fi
    fi
    
    if [ -z "$NO_FILES" ]; then
        if backup_files; then
            FILES_SUCCESS=1
        fi
    fi
    
    if [ -z "$NO_CONFIG" ]; then
        if backup_config; then
            CONFIG_SUCCESS=1
        fi
    fi
    
    # Create manifest
    create_manifest
    
    # Cleanup old backups if requested
    if [ $cleanup_days -gt 0 ]; then
        cleanup_old_backups $cleanup_days
    fi
    
    # Final status
    print_status "Backup process completed!"
    
    local success_count=$((DB_SUCCESS + FILES_SUCCESS + CONFIG_SUCCESS))
    local total_items=3
    
    if [ -n "$NO_DB" ]; then total_items=$((total_items - 1)); fi
    if [ -n "$NO_FILES" ]; then total_items=$((total_items - 1)); fi
    if [ -n "$NO_CONFIG" ]; then total_items=$((total_items - 1)); fi
    
    if [ $success_count -eq $total_items ]; then
        print_status "All backups completed successfully ($success_count/$total_items)"
        
        # Show backup summary
        echo ""
        echo "Backup Summary:"
        echo "==============="
        echo "Database: $([ -n "$NO_DB" ] && echo "Skipped" || ([ $DB_SUCCESS -eq 1 ] && echo "✓ Success" || echo "✗ Failed"))"
        echo "Files:    $([ -n "$NO_FILES" ] && echo "Skipped" || ([ $FILES_SUCCESS -eq 1 ] && echo "✓ Success" || echo "✗ Failed"))"
        echo "Config:   $([ -n "$NO_CONFIG" ] && echo "Skipped" || ([ $CONFIG_SUCCESS -eq 1 ] && echo "✓ Success" || echo "✗ Failed"))"
        echo ""
        echo "Backup files are located in: $BACKUP_DIR"
        echo "Total backup size: $(du -sh "$BACKUP_DIR"/*backup*$DATE* 2>/dev/null | awk '{sum += $1} END {print sum}')"
        
        exit 0
    else
        print_error "Some backups failed ($success_count/$total_items completed)"
        exit 1
    fi
}

# Run main function with all arguments
main "$@"