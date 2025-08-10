#!/bin/bash

# RTMP Streaming Application - Ubuntu Auto-Install Script
# This script can be downloaded and run on any Ubuntu server
# Usage: curl -sSL https://raw.githubusercontent.com/your-repo/main/install.sh | bash

set -e  # Exit on any error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Application configuration
APP_NAME="rtmp-streaming-app"
APP_DIR="/var/www/$APP_NAME"
REPO_URL="https://github.com/your-username/rtmp-streaming-app.git"  # Replace with your actual repo
DB_NAME="${APP_NAME}_production"
DB_USER="$APP_NAME"
SERVICE_PORT=3000

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        print_error "This script should not be run as root for security reasons."
        print_status "Please run as a regular user with sudo privileges."
        exit 1
    fi
}

# Function to check Ubuntu version
check_ubuntu() {
    if ! grep -q "Ubuntu" /etc/os-release; then
        print_error "This script is designed for Ubuntu systems only."
        exit 1
    fi
    
    UBUNTU_VERSION=$(lsb_release -rs)
    if (( $(echo "$UBUNTU_VERSION < 20.04" | bc -l) )); then
        print_error "Ubuntu 20.04 or later is required. Current version: $UBUNTU_VERSION"
        exit 1
    fi
    
    print_success "Ubuntu $UBUNTU_VERSION detected"
}

# Function to get user input for configuration
get_user_input() {
    echo
    print_status "Please provide the following information for deployment:"
    
    # Domain name
    read -p "Enter your domain name (or press Enter to use server IP): " DOMAIN_NAME
    if [ -z "$DOMAIN_NAME" ]; then
        DOMAIN_NAME="_"  # Nginx wildcard for any domain
    fi
    
    # Database password
    while true; do
        echo
        read -s -p "Enter a secure password for the database user '$DB_USER': " DB_PASSWORD
        echo
        read -s -p "Confirm the password: " DB_PASSWORD_CONFIRM
        echo
        
        if [ "$DB_PASSWORD" = "$DB_PASSWORD_CONFIRM" ]; then
            if [ ${#DB_PASSWORD} -lt 8 ]; then
                print_warning "Password should be at least 8 characters long."
                continue
            fi
            break
        else
            print_warning "Passwords do not match. Please try again."
        fi
    done
    
    # Repository URL
    echo
    read -p "Enter Git repository URL (or press Enter for default): " CUSTOM_REPO_URL
    if [ ! -z "$CUSTOM_REPO_URL" ]; then
        REPO_URL="$CUSTOM_REPO_URL"
    fi
    
    # SSL certificate
    echo
    if [ "$DOMAIN_NAME" != "_" ]; then
        read -p "Do you want to setup SSL certificate with Let's Encrypt? (y/n): " SETUP_SSL
        SETUP_SSL=${SETUP_SSL,,} # Convert to lowercase
    else
        SETUP_SSL="n"
        print_warning "SSL setup skipped (no domain name provided)"
    fi
}

# Function to update system
update_system() {
    print_status "Updating system packages..."
    sudo apt update && sudo apt upgrade -y
    sudo apt install -y curl wget git unzip software-properties-common
    print_success "System updated successfully"
}

# Function to install Node.js
install_nodejs() {
    print_status "Installing Node.js 20..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -ge 18 ]; then
            print_success "Node.js $NODE_VERSION already installed"
            return
        fi
    fi
    
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    
    # Verify installation
    NODE_VERSION=$(node --version)
    NPM_VERSION=$(npm --version)
    print_success "Node.js $NODE_VERSION and npm $NPM_VERSION installed"
}

# Function to install PostgreSQL
install_postgresql() {
    print_status "Installing PostgreSQL..."
    
    if command -v psql &> /dev/null; then
        print_success "PostgreSQL already installed"
        return
    fi
    
    sudo apt install -y postgresql postgresql-contrib
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
    
    print_success "PostgreSQL installed and started"
}

# Function to setup database
setup_database() {
    print_status "Setting up database..."
    
    # Check if database already exists
    DB_EXISTS=$(sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -w "$DB_NAME" | wc -l)
    
    if [ $DB_EXISTS -eq 0 ]; then
        # Create user and database
        sudo -u postgres psql << EOF
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
CREATE DATABASE $DB_NAME OWNER $DB_USER;
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
\q
EOF
        print_success "Database and user created"
    else
        print_warning "Database $DB_NAME already exists"
    fi
    
    # Test connection
    export PGPASSWORD="$DB_PASSWORD"
    if psql -h localhost -U "$DB_USER" -d "$DB_NAME" -c "SELECT version();" &> /dev/null; then
        print_success "Database connection test successful"
    else
        print_error "Database connection test failed"
        exit 1
    fi
}

# Function to install Nginx
install_nginx() {
    print_status "Installing Nginx..."
    
    if command -v nginx &> /dev/null; then
        print_success "Nginx already installed"
        return
    fi
    
    sudo apt install -y nginx
    sudo systemctl start nginx
    sudo systemctl enable nginx
    
    print_success "Nginx installed and started"
}

# Function to install PM2
install_pm2() {
    print_status "Installing PM2..."
    
    if command -v pm2 &> /dev/null; then
        print_success "PM2 already installed"
        return
    fi
    
    sudo npm install -g pm2
    print_success "PM2 installed"
}

# Function to clone and setup application
setup_application() {
    print_status "Setting up application..."
    
    # Create application directory
    sudo mkdir -p "$APP_DIR"
    sudo chown $USER:$USER "$APP_DIR"
    
    # Clone repository
    if [ -d "$APP_DIR/.git" ]; then
        print_status "Updating existing repository..."
        cd "$APP_DIR"
        git pull origin main
    else
        print_status "Cloning repository..."
        git clone "$REPO_URL" "$APP_DIR"
        cd "$APP_DIR"
    fi
    
    # Install dependencies
    print_status "Installing application dependencies..."
    npm install --production
    
    # Build application
    print_status "Building application..."
    npm run build
    
    # Create environment file
    print_status "Creating environment configuration..."
    cat > .env.production << EOF
NODE_ENV=production
PORT=$SERVICE_PORT
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME
PGHOST=localhost
PGPORT=5432
PGUSER=$DB_USER
PGPASSWORD=$DB_PASSWORD
PGDATABASE=$DB_NAME
EOF
    
    # Setup database schema
    print_status "Setting up database schema..."
    npm run db:push
    
    print_success "Application setup completed"
}

# Function to configure PM2
configure_pm2() {
    print_status "Configuring PM2..."
    
    cd "$APP_DIR"
    
    # Stop existing application if running
    pm2 stop "$APP_NAME" 2>/dev/null || true
    pm2 delete "$APP_NAME" 2>/dev/null || true
    
    # Start application
    pm2 start ecosystem.config.js --env production
    pm2 save
    
    # Setup startup script
    STARTUP_CMD=$(pm2 startup | tail -1)
    if [[ $STARTUP_CMD == sudo* ]]; then
        eval "$STARTUP_CMD"
    fi
    
    print_success "PM2 configured and application started"
}

# Function to configure Nginx
configure_nginx() {
    print_status "Configuring Nginx..."
    
    # Create Nginx configuration
    sudo tee /etc/nginx/sites-available/"$APP_NAME" > /dev/null << EOF
server {
    listen 80;
    server_name $DOMAIN_NAME;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: ws: wss:;" always;

    # Rate limiting
    limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;

    # WebSocket support
    location /ws {
        proxy_pass http://localhost:$SERVICE_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 86400;
    }

    # API endpoints with rate limiting
    location /api {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://localhost:$SERVICE_PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Static assets
    location /assets {
        proxy_pass http://localhost:$SERVICE_PORT;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Main application
    location / {
        proxy_pass http://localhost:$SERVICE_PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Security - deny hidden files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }

    # File upload size
    client_max_body_size 100M;
    client_body_timeout 60s;
    client_header_timeout 60s;
}
EOF
    
    # Enable site
    sudo ln -sf /etc/nginx/sites-available/"$APP_NAME" /etc/nginx/sites-enabled/
    
    # Remove default site if it exists
    sudo rm -f /etc/nginx/sites-enabled/default
    
    # Test configuration
    if sudo nginx -t; then
        sudo systemctl reload nginx
        print_success "Nginx configured successfully"
    else
        print_error "Nginx configuration test failed"
        exit 1
    fi
}

# Function to setup firewall
setup_firewall() {
    print_status "Configuring firewall..."
    
    # Reset and configure UFW
    sudo ufw --force reset
    sudo ufw default deny incoming
    sudo ufw default allow outgoing
    sudo ufw allow ssh
    sudo ufw allow 80/tcp
    sudo ufw allow 443/tcp
    sudo ufw --force enable
    
    print_success "Firewall configured"
}

# Function to setup SSL certificate
setup_ssl() {
    if [ "$SETUP_SSL" != "y" ] || [ "$DOMAIN_NAME" = "_" ]; then
        print_warning "SSL setup skipped"
        return
    fi
    
    print_status "Setting up SSL certificate..."
    
    # Install Certbot
    if ! command -v certbot &> /dev/null; then
        sudo apt install -y certbot python3-certbot-nginx
    fi
    
    # Get certificate
    if sudo certbot --nginx -d "$DOMAIN_NAME" --non-interactive --agree-tos --email admin@"$DOMAIN_NAME"; then
        # Setup auto-renewal
        (sudo crontab -l 2>/dev/null; echo "0 12 * * * /usr/bin/certbot renew --quiet") | sudo crontab -
        print_success "SSL certificate installed and auto-renewal configured"
    else
        print_warning "SSL certificate installation failed, but application is still accessible via HTTP"
    fi
}

# Function to setup monitoring and backups
setup_monitoring() {
    print_status "Setting up monitoring and backups..."
    
    # Create backup script
    cat > "$HOME/backup-$APP_NAME.sh" << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/rtmp-streaming-app"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Database backup
pg_dump postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/db_backup_$DATE.sql"
EOF
    
    # Replace variables in backup script
    sed -i "s/\$DB_USER/$DB_USER/g" "$HOME/backup-$APP_NAME.sh"
    sed -i "s/\$DB_PASSWORD/$DB_PASSWORD/g" "$HOME/backup-$APP_NAME.sh"
    sed -i "s/\$DB_NAME/$DB_NAME/g" "$HOME/backup-$APP_NAME.sh"
    
    chmod +x "$HOME/backup-$APP_NAME.sh"
    
    # Setup automated backups
    (crontab -l 2>/dev/null; echo "0 2 * * * $HOME/backup-$APP_NAME.sh") | crontab -
    
    # Create log directory
    mkdir -p "$APP_DIR/logs"
    
    # Setup log rotation
    sudo tee /etc/logrotate.d/"$APP_NAME" > /dev/null << EOF
$APP_DIR/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        pm2 reload $APP_NAME
    endscript
}
EOF
    
    print_success "Monitoring and backups configured"
}

# Function to run health checks
run_health_checks() {
    print_status "Running health checks..."
    
    # Wait for application to fully start
    sleep 15
    
    # Check PM2 status
    if pm2 list | grep -q "$APP_NAME.*online"; then
        print_success "✓ Application is running in PM2"
    else
        print_error "✗ Application failed to start in PM2"
        pm2 logs "$APP_NAME" --lines 20
        exit 1
    fi
    
    # Check application health endpoint
    if curl -f http://localhost:$SERVICE_PORT/api/health &> /dev/null; then
        print_success "✓ Application health check passed"
    else
        print_error "✗ Application health check failed"
        exit 1
    fi
    
    # Check Nginx
    if sudo nginx -t &> /dev/null && sudo systemctl is-active nginx &> /dev/null; then
        print_success "✓ Nginx is running and configured correctly"
    else
        print_error "✗ Nginx configuration error"
        exit 1
    fi
    
    # Check database connection
    export PGPASSWORD="$DB_PASSWORD"
    if psql -h localhost -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" &> /dev/null; then
        print_success "✓ Database connection successful"
    else
        print_error "✗ Database connection failed"
        exit 1
    fi
    
    # Check external access
    SERVER_IP=$(curl -s http://checkip.amazonaws.com/ || hostname -I | awk '{print $1}')
    if [ "$DOMAIN_NAME" != "_" ]; then
        ACCESS_URL="http://$DOMAIN_NAME"
        if [ "$SETUP_SSL" = "y" ]; then
            ACCESS_URL="https://$DOMAIN_NAME"
        fi
    else
        ACCESS_URL="http://$SERVER_IP"
    fi
    
    print_success "All health checks passed!"
    echo
    print_success "🎉 RTMP Streaming Application deployed successfully!"
    echo
    echo "📊 Deployment Summary:"
    echo "├── Application: $APP_NAME"
    echo "├── Directory: $APP_DIR"
    echo "├── Database: $DB_NAME"
    echo "├── Service Port: $SERVICE_PORT"
    echo "└── Access URL: $ACCESS_URL"
    echo
    echo "🔧 Management Commands:"
    echo "├── View status: pm2 status"
    echo "├── View logs: pm2 logs $APP_NAME"
    echo "├── Restart app: pm2 restart $APP_NAME"
    echo "├── Monitor: pm2 monit"
    echo "└── Backup DB: $HOME/backup-$APP_NAME.sh"
    echo
    echo "🌐 Your RTMP streaming application is now accessible at:"
    echo "   $ACCESS_URL"
    echo
}

# Function to handle errors
handle_error() {
    print_error "Installation failed at step: $1"
    print_status "Check the error messages above for details."
    print_status "You can re-run this script after fixing the issues."
    exit 1
}

# Main installation function
main() {
    echo "================================================================"
    echo "        RTMP Streaming Application - Ubuntu Installer"
    echo "================================================================"
    echo
    
    # Trap errors
    trap 'handle_error "Unknown step"' ERR
    
    # Pre-flight checks
    check_root
    check_ubuntu
    
    # Get user configuration
    get_user_input
    
    echo
    print_status "Starting installation with the following configuration:"
    echo "├── Domain: $DOMAIN_NAME"
    echo "├── Database: $DB_NAME"
    echo "├── Repository: $REPO_URL"
    echo "└── SSL: $SETUP_SSL"
    echo
    
    read -p "Press Enter to continue or Ctrl+C to cancel..."
    echo
    
    # Installation steps
    update_system || handle_error "System update"
    install_nodejs || handle_error "Node.js installation"
    install_postgresql || handle_error "PostgreSQL installation"
    setup_database || handle_error "Database setup"
    install_nginx || handle_error "Nginx installation"
    install_pm2 || handle_error "PM2 installation"
    setup_application || handle_error "Application setup"
    configure_pm2 || handle_error "PM2 configuration"
    configure_nginx || handle_error "Nginx configuration"
    setup_firewall || handle_error "Firewall setup"
    setup_ssl || handle_error "SSL setup"
    setup_monitoring || handle_error "Monitoring setup"
    run_health_checks || handle_error "Health checks"
}

# Run main function
main "$@"