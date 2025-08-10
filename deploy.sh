#!/bin/bash

# RTMP Streaming Application Deployment Script
# Usage: ./deploy.sh [environment]
# environment: development (default) or production

set -e  # Exit on any error

ENVIRONMENT=${1:-development}
APP_NAME="rtmp-streaming-app"
DEPLOY_DIR="/var/www/$APP_NAME"
BACKUP_DIR="/var/backups/$APP_NAME"

echo "🚀 Starting deployment for $ENVIRONMENT environment..."

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo "⚠️  This script should not be run as root for security reasons."
   exit 1
fi

# Function to create backup
create_backup() {
    if [ -d "$DEPLOY_DIR" ]; then
        echo "📦 Creating backup..."
        sudo mkdir -p $BACKUP_DIR
        TIMESTAMP=$(date +%Y%m%d_%H%M%S)
        sudo tar -czf $BACKUP_DIR/backup_$TIMESTAMP.tar.gz -C $DEPLOY_DIR .
        echo "✅ Backup created: $BACKUP_DIR/backup_$TIMESTAMP.tar.gz"
    fi
}

# Function to install system dependencies
install_dependencies() {
    echo "📋 Installing system dependencies..."
    
    # Update system
    sudo apt update
    
    # Install Node.js if not present
    if ! command -v node &> /dev/null; then
        echo "Installing Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
    
    # Install PostgreSQL if not present
    if ! command -v psql &> /dev/null; then
        echo "Installing PostgreSQL..."
        sudo apt install postgresql postgresql-contrib -y
        sudo systemctl start postgresql
        sudo systemctl enable postgresql
    fi
    
    # Install Nginx if not present
    if ! command -v nginx &> /dev/null; then
        echo "Installing Nginx..."
        sudo apt install nginx -y
        sudo systemctl start nginx
        sudo systemctl enable nginx
    fi
    
    # Install PM2 if not present
    if ! command -v pm2 &> /dev/null; then
        echo "Installing PM2..."
        sudo npm install -g pm2
    fi
    
    echo "✅ System dependencies installed"
}

# Function to setup database
setup_database() {
    echo "🗄️  Setting up database..."
    
    # Check if database exists
    DB_EXISTS=$(sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -w ${APP_NAME}_${ENVIRONMENT} | wc -l)
    
    if [ $DB_EXISTS -eq 0 ]; then
        echo "Creating database and user..."
        sudo -u postgres createuser --createdb $APP_NAME 2>/dev/null || true
        sudo -u postgres createdb ${APP_NAME}_${ENVIRONMENT} --owner=$APP_NAME
        
        # Set password for database user
        echo "Please set a password for the database user '$APP_NAME':"
        sudo -u postgres psql -c "ALTER USER $APP_NAME PASSWORD '$DB_PASSWORD';"
    fi
    
    echo "✅ Database setup complete"
}

# Function to deploy application
deploy_application() {
    echo "🔨 Deploying application..."
    
    # Create deploy directory
    sudo mkdir -p $DEPLOY_DIR
    sudo chown $USER:$USER $DEPLOY_DIR
    
    # Copy application files
    cp -r . $DEPLOY_DIR/
    cd $DEPLOY_DIR
    
    # Install dependencies
    echo "Installing Node.js dependencies..."
    npm install --production
    
    # Build application
    echo "Building application..."
    npm run build
    
    # Setup environment file
    if [ ! -f ".env.$ENVIRONMENT" ]; then
        echo "Creating environment file..."
        cat > .env.$ENVIRONMENT << EOF
NODE_ENV=$ENVIRONMENT
PORT=3000
DATABASE_URL=postgresql://$APP_NAME:$DB_PASSWORD@localhost:5432/${APP_NAME}_${ENVIRONMENT}
PGHOST=localhost
PGPORT=5432
PGUSER=$APP_NAME
PGPASSWORD=$DB_PASSWORD
PGDATABASE=${APP_NAME}_${ENVIRONMENT}
EOF
    fi
    
    # Run database migrations
    echo "Running database migrations..."
    npm run db:push
    
    echo "✅ Application deployed"
}

# Function to configure PM2
configure_pm2() {
    echo "⚙️  Configuring PM2..."
    
    cd $DEPLOY_DIR
    
    # Stop existing application
    pm2 stop $APP_NAME 2>/dev/null || true
    pm2 delete $APP_NAME 2>/dev/null || true
    
    # Start application with PM2
    pm2 start ecosystem.config.js --env $ENVIRONMENT
    
    # Save PM2 configuration
    pm2 save
    
    # Setup PM2 startup
    pm2 startup | tail -1 | sudo bash || true
    
    echo "✅ PM2 configured"
}

# Function to configure Nginx
configure_nginx() {
    echo "🌐 Configuring Nginx..."
    
    # Create Nginx configuration
    sudo tee /etc/nginx/sites-available/$APP_NAME > /dev/null << EOF
server {
    listen 80;
    server_name _;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # WebSocket support
    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # API endpoints
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Main application
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    client_max_body_size 100M;
}
EOF
    
    # Enable site
    sudo ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    
    # Test and reload Nginx
    sudo nginx -t
    sudo systemctl reload nginx
    
    echo "✅ Nginx configured"
}

# Function to setup firewall
setup_firewall() {
    echo "🔒 Setting up firewall..."
    
    # Configure UFW
    sudo ufw --force reset
    sudo ufw default deny incoming
    sudo ufw default allow outgoing
    sudo ufw allow ssh
    sudo ufw allow 80
    sudo ufw allow 443
    sudo ufw --force enable
    
    echo "✅ Firewall configured"
}

# Function to setup monitoring
setup_monitoring() {
    echo "📊 Setting up monitoring..."
    
    # Create log directory
    mkdir -p $DEPLOY_DIR/logs
    
    # Setup log rotation
    sudo tee /etc/logrotate.d/$APP_NAME > /dev/null << EOF
$DEPLOY_DIR/logs/*.log {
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
    
    echo "✅ Monitoring setup complete"
}

# Function to run health checks
health_check() {
    echo "🏥 Running health checks..."
    
    # Wait for application to start
    sleep 10
    
    # Check if application is running
    if pm2 list | grep -q "$APP_NAME.*online"; then
        echo "✅ Application is running"
    else
        echo "❌ Application failed to start"
        pm2 logs $APP_NAME --lines 20
        exit 1
    fi
    
    # Check if application responds
    if curl -f http://localhost:3000/api/health &> /dev/null; then
        echo "✅ Application health check passed"
    else
        echo "❌ Application health check failed"
        exit 1
    fi
    
    # Check database connection
    if npm run db:check &> /dev/null; then
        echo "✅ Database connection successful"
    else
        echo "❌ Database connection failed"
        exit 1
    fi
}

# Main deployment process
main() {
    echo "🎯 Deploying $APP_NAME to $ENVIRONMENT environment"
    
    # Prompt for database password if not set
    if [ -z "$DB_PASSWORD" ]; then
        echo -n "Enter database password for user '$APP_NAME': "
        read -s DB_PASSWORD
        echo
        export DB_PASSWORD
    fi
    
    # Run deployment steps
    create_backup
    install_dependencies
    setup_database
    deploy_application
    configure_pm2
    configure_nginx
    setup_firewall
    setup_monitoring
    health_check
    
    echo ""
    echo "🎉 Deployment completed successfully!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Configure your domain name in Nginx"
    echo "2. Setup SSL certificate with: sudo certbot --nginx"
    echo "3. Configure environment-specific settings"
    echo "4. Setup automated backups"
    echo ""
    echo "📊 Monitor your application:"
    echo "- Application logs: pm2 logs $APP_NAME"
    echo "- Application status: pm2 status"
    echo "- System monitoring: pm2 monit"
    echo ""
    echo "🌐 Your application should be available at: http://your-server-ip"
}

# Run main function
main "$@"