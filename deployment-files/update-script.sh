#!/bin/bash

# FieldX Application Update Script
# Automates the process of updating the FieldX application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_DIR="$HOME/fieldx-deploy"
BACKUP_BEFORE_UPDATE=true
UPDATE_LOG="$PROJECT_DIR/logs/update.log"

# Function to log messages
log_message() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$UPDATE_LOG"
}

# Function to print colored output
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

print_header() {
    echo -e "\n${BLUE}=== $1 ===${NC}"
}

# Function to check if we're in a git repository
check_git_repo() {
    if [ -d "$PROJECT_DIR/.git" ]; then
        return 0
    else
        return 1
    fi
}

# Function to create pre-update backup
create_backup() {
    if [ "$BACKUP_BEFORE_UPDATE" = true ]; then
        print_status "Creating pre-update backup..."
        
        if [ -f "$PROJECT_DIR/scripts/backup-script.sh" ]; then
            if bash "$PROJECT_DIR/scripts/backup-script.sh" --no-config; then
                print_status "Pre-update backup completed successfully"
            else
                print_warning "Pre-update backup failed, continuing anyway..."
            fi
        else
            print_warning "Backup script not found, skipping backup"
        fi
    fi
}

# Function to stop services
stop_services() {
    print_status "Stopping FieldX services..."
    
    # Stop PM2 application
    if command -v pm2 >/dev/null 2>&1; then
        if pm2 list | grep -q "fieldx-api"; then
            pm2 stop fieldx-api
            print_status "PM2 application stopped"
        else
            print_warning "PM2 application not found or already stopped"
        fi
    fi
    
    # Stop Docker services if using Docker
    if [ -f "$PROJECT_DIR/docker-compose.prod.yml" ]; then
        if command -v docker-compose >/dev/null 2>&1; then
            cd "$PROJECT_DIR"
            docker-compose -f docker-compose.prod.yml stop
            print_status "Docker services stopped"
        fi
    fi
}

# Function to start services
start_services() {
    print_status "Starting FieldX services..."
    
    # Start Docker services if using Docker
    if [ -f "$PROJECT_DIR/docker-compose.prod.yml" ]; then
        if command -v docker-compose >/dev/null 2>&1; then
            cd "$PROJECT_DIR"
            docker-compose -f docker-compose.prod.yml up -d
            print_status "Docker services started"
        fi
    fi
    
    # Start PM2 application
    if command -v pm2 >/dev/null 2>&1; then
        if [ -f "$PROJECT_DIR/ecosystem.config.js" ]; then
            pm2 start ecosystem.config.js
            print_status "PM2 application started"
        else
            print_warning "PM2 ecosystem config not found"
        fi
    fi
}

# Function to update code
update_code() {
    print_status "Updating application code..."
    
    cd "$PROJECT_DIR"
    
    if check_git_repo; then
        # Check for uncommitted changes
        if ! git diff-index --quiet HEAD --; then
            print_warning "Uncommitted changes detected. Stashing..."
            git stash push -m "Auto-stash before update $(date)"
        fi
        
        # Fetch latest changes
        print_status "Fetching latest changes..."
        if ! git fetch origin; then
            print_error "Failed to fetch from remote repository"
            return 1
        fi
        
        # Check current branch
        current_branch=$(git branch --show-current)
        print_status "Current branch: $current_branch"
        
        # Pull latest changes
        print_status "Pulling latest changes..."
        if ! git pull origin "$current_branch"; then
            print_error "Failed to pull latest changes"
            return 1
        fi
        
        print_status "Code updated successfully"
    else
        print_warning "Not a git repository, skipping code update"
    fi
}

# Function to update dependencies
update_dependencies() {
    print_status "Updating application dependencies..."
    
    cd "$PROJECT_DIR"
    
    # Update server dependencies
    if [ -d "packages/server" ]; then
        print_status "Updating server dependencies..."
        cd packages/server
        
        if [ -f "package.json" ]; then
            npm install --production
            print_status "Server dependencies updated"
        else
            print_warning "Server package.json not found"
        fi
        
        cd "$PROJECT_DIR"
    fi
    
    # Update and rebuild web admin
    if [ -d "packages/web-admin" ]; then
        print_status "Updating web admin dependencies..."
        cd packages/web-admin
        
        if [ -f "package.json" ]; then
            npm install
            print_status "Web admin dependencies updated"
            
            # Build production version
            print_status "Building web admin..."
            if npm run build; then
                # Copy built files to NGINX directory
                if [ -d "../nginx/html" ]; then
                    rm -rf ../nginx/html/*
                    cp -r dist/* ../nginx/html/
                    print_status "Web admin build copied to NGINX directory"
                fi
            else
                print_error "Web admin build failed"
                return 1
            fi
        else
            print_warning "Web admin package.json not found"
        fi
        
        cd "$PROJECT_DIR"
    fi
    
    print_status "Dependencies update completed"
}

# Function to update Docker images
update_docker_images() {
    print_status "Updating Docker images..."
    
    cd "$PROJECT_DIR"
    
    if [ -f "docker-compose.prod.yml" ]; then
        # Pull latest images
        docker-compose -f docker-compose.prod.yml pull
        
        # Rebuild with latest images
        docker-compose -f docker-compose.prod.yml build --no-cache
        
        print_status "Docker images updated"
    else
        print_warning "Docker Compose file not found, skipping Docker update"
    fi
}

# Function to run database migrations
run_migrations() {
    print_status "Checking for database migrations..."
    
    # This would depend on your specific migration setup
    # Add your migration commands here
    print_status "Database migration check completed (implement your migration logic)"
}

# Function to restart services
restart_services() {
    print_status "Restarting services..."
    
    # Reload PM2
    if command -v pm2 >/dev/null 2>&1; then
        pm2 reload fieldx-api
        print_status "PM2 application reloaded"
    fi
    
    # Reload NGINX
    if command -v nginx >/dev/null 2>&1; then
        sudo systemctl reload nginx
        print_status "NGINX reloaded"
    fi
}

# Function to test application
test_application() {
    print_status "Testing application..."
    
    # Wait for services to start
    sleep 10
    
    # Test API health
    if command -v curl >/dev/null 2>&1; then
        if curl -f -s --max-time 30 http://localhost/health >/dev/null 2>&1; then
            print_status "API health test passed"
        elif curl -f -s --max-time 30 http://localhost:5000/health >/dev/null 2>&1; then
            print_status "API health test passed (port 5000)"
        else
            print_warning "API health test failed"
        fi
    fi
    
    # Run health check script if available
    if [ -f "$PROJECT_DIR/scripts/health-check.sh" ]; then
        print_status "Running health check..."
        if bash "$PROJECT_DIR/scripts/health-check.sh"; then
            print_status "Health check passed"
        else
            print_warning "Health check reported issues"
        fi
    fi
}

# Function to show update summary
show_summary() {
    print_header "Update Summary"
    
    echo "Update completed at: $(date)"
    echo "Git status:"
    
    if check_git_repo; then
        cd "$PROJECT_DIR"
        git log --oneline -5 2>/dev/null || echo "Git log not available"
        echo ""
        echo "Current commit: $(git rev-parse HEAD 2>/dev/null || echo 'Unknown')"
    fi
    
    echo ""
    echo "Service status:"
    if command -v pm2 >/dev/null 2>&1; then
        pm2 list | grep fieldx-api || echo "PM2 application status unknown"
    fi
    
    if command -v docker-compose >/dev/null 2>&1; then
        docker-compose -f "$PROJECT_DIR/docker-compose.prod.yml" ps 2>/dev/null || echo "Docker status unknown"
    fi
}

# Main update function
main() {
    local update_type="${1:-full}"  # Options: code, dependencies, full
    
    print_header "FieldX Application Update"
    echo "Update type: $update_type"
    echo "Project directory: $PROJECT_DIR"
    echo "Started at: $(date)"
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --no-backup)
                BACKUP_BEFORE_UPDATE=false
                shift
                ;;
            --type)
                update_type="$2"
                shift 2
                ;;
            *)
                shift
                ;;
        esac
    done
    
    # Create log directory if it doesn't exist
    mkdir -p "$(dirname "$UPDATE_LOG")"
    
    # Start update process
    if [ "$BACKUP_BEFORE_UPDATE" = true ]; then
        create_backup
    fi
    
    stop_services
    
    case "$update_type" in
        "code")
            update_code
            ;;
        "dependencies")
            update_dependencies
            ;;
        "docker")
            update_docker_images
            ;;
        "full")
            update_code
            update_dependencies
            update_docker_images
            ;;
        *)
            print_error "Unknown update type: $update_type"
            exit 1
            ;;
    esac
    
    run_migrations
    
    start_services
    restart_services
    test_application
    
    show_summary
    
    print_status "Update process completed successfully!"
}

# Check if running from the correct directory
if [ ! -d "$PROJECT_DIR" ]; then
    print_error "Project directory not found: $PROJECT_DIR"
    exit 1
fi

# Run main function with all arguments
main "$@"