# Step-by-Step Ubuntu Deployment Guide

## Prerequisites
- Ubuntu 20.04+ server with sudo access
- At least 4GB RAM and 2 CPU cores
- Domain name (optional but recommended)
- SSH access to your server

## Step 1: Server Preparation

### 1.1 Connect to your server
```bash
ssh username@your-server-ip
```

### 1.2 Update the system
```bash
sudo apt update && sudo apt upgrade -y
```

### 1.3 Install essential tools
```bash
sudo apt install curl wget git unzip -y
```

## Step 2: Install Node.js 20

### 2.1 Add NodeSource repository
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
```

### 2.2 Install Node.js
```bash
sudo apt-get install -y nodejs
```

### 2.3 Verify installation
```bash
node --version
npm --version
```

## Step 3: Install PostgreSQL

### 3.1 Install PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib -y
```

### 3.2 Start and enable PostgreSQL
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3.3 Check PostgreSQL status
```bash
sudo systemctl status postgresql
```

## Step 4: Setup Database

### 4.1 Switch to postgres user
```bash
sudo -u postgres psql
```

### 4.2 Create database and user (run these commands in PostgreSQL prompt)
```sql
CREATE USER streamapp WITH PASSWORD 'YourSecurePassword123!';
CREATE DATABASE streamapp_production OWNER streamapp;
GRANT ALL PRIVILEGES ON DATABASE streamapp_production TO streamapp;
\q
```

### 4.3 Test database connection
```bash
psql -h localhost -U streamapp -d streamapp_production -c "SELECT version();"
```
(Enter password when prompted)

## Step 5: Install Nginx

### 5.1 Install Nginx
```bash
sudo apt install nginx -y
```

### 5.2 Start and enable Nginx
```bash
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 5.3 Check Nginx status
```bash
sudo systemctl status nginx
```

## Step 6: Install PM2

### 6.1 Install PM2 globally
```bash
sudo npm install -g pm2
```

### 6.2 Verify PM2 installation
```bash
pm2 --version
```

## Step 7: Deploy Application

### 7.1 Create application directory
```bash
sudo mkdir -p /var/www/rtmp-streaming-app
sudo chown $USER:$USER /var/www/rtmp-streaming-app
```

### 7.2 Upload your application files
Option A - Using SCP from your local machine:
```bash
scp -r ./your-project-folder/* username@your-server-ip:/var/www/rtmp-streaming-app/
```

Option B - Using Git (if you have a repository):
```bash
cd /var/www/rtmp-streaming-app
git clone https://github.com/yourusername/your-repo.git .
```

Option C - Manual upload via file manager/FTP

### 7.3 Navigate to application directory
```bash
cd /var/www/rtmp-streaming-app
```

### 7.4 Install application dependencies
```bash
npm install --production
```

### 7.5 Build the application
```bash
npm run build
```

## Step 8: Configure Environment

### 8.1 Create production environment file
```bash
nano .env.production
```

### 8.2 Add the following content (replace password with your actual password):
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://streamapp:YourSecurePassword123!@localhost:5432/streamapp_production
PGHOST=localhost
PGPORT=5432
PGUSER=streamapp
PGPASSWORD=YourSecurePassword123!
PGDATABASE=streamapp_production
```

### 8.3 Save and exit (Ctrl+X, then Y, then Enter)

## Step 9: Setup Database Schema

### 9.1 Run database migrations
```bash
npm run db:push
```

## Step 10: Configure PM2

### 10.1 Start application with PM2
```bash
pm2 start ecosystem.config.js --env production
```

### 10.2 Save PM2 configuration
```bash
pm2 save
```

### 10.3 Setup PM2 startup script
```bash
pm2 startup
```
(Follow the command it gives you - copy and run it with sudo)

### 10.4 Check application status
```bash
pm2 status
pm2 logs rtmp-streaming-app
```

## Step 11: Configure Nginx Reverse Proxy

### 11.1 Create Nginx configuration file
```bash
sudo nano /etc/nginx/sites-available/rtmp-streaming-app
```

### 11.2 Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;  # Replace with your domain or use _ for any domain

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # WebSocket support for real-time features
    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # API endpoints
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Main application
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # File upload size (for large video files)
    client_max_body_size 100M;
}
```

### 11.3 Enable the site
```bash
sudo ln -s /etc/nginx/sites-available/rtmp-streaming-app /etc/nginx/sites-enabled/
```

### 11.4 Remove default Nginx site (optional)
```bash
sudo rm /etc/nginx/sites-enabled/default
```

### 11.5 Test Nginx configuration
```bash
sudo nginx -t
```

### 11.6 Reload Nginx
```bash
sudo systemctl reload nginx
```

## Step 12: Configure Firewall

### 12.1 Setup UFW firewall
```bash
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw --force enable
```

### 12.2 Check firewall status
```bash
sudo ufw status
```

## Step 13: SSL Certificate (Recommended)

### 13.1 Install Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 13.2 Obtain SSL certificate (replace with your domain)
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### 13.3 Setup automatic renewal
```bash
sudo crontab -e
```
Add this line:
```
0 12 * * * /usr/bin/certbot renew --quiet
```

## Step 14: Test Your Deployment

### 14.1 Check application health
```bash
curl http://localhost:3000/api/health
```

### 14.2 Check from external access
Open your browser and go to:
- `http://your-server-ip` or `http://your-domain.com`
- You should see your RTMP streaming application

### 14.3 Monitor application
```bash
pm2 monit
```

## Step 15: Setup Monitoring and Backups

### 15.1 Create backup script
```bash
nano ~/backup-db.sh
```

Add:
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/rtmp-streaming-app"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump -h localhost -U streamapp streamapp_production > $BACKUP_DIR/db_backup_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete
```

### 15.2 Make backup script executable
```bash
chmod +x ~/backup-db.sh
```

### 15.3 Setup automated backups
```bash
crontab -e
```
Add:
```
0 2 * * * /home/yourusername/backup-db.sh
```

### 15.4 Create log directory and setup log rotation
```bash
mkdir -p /var/www/rtmp-streaming-app/logs

sudo nano /etc/logrotate.d/rtmp-streaming-app
```

Add:
```
/var/www/rtmp-streaming-app/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        pm2 reload rtmp-streaming-app
    endscript
}
```

## Step 16: Final Verification

### 16.1 Check all services
```bash
# Check PM2 status
pm2 status

# Check Nginx status
sudo systemctl status nginx

# Check PostgreSQL status
sudo systemctl status postgresql

# Check application logs
pm2 logs rtmp-streaming-app
```

### 16.2 Test application functionality
1. Open your browser and go to your server's IP or domain
2. Try creating a stream configuration
3. Test the WebSocket connection (real-time updates)
4. Check the console logs functionality

## Troubleshooting Common Issues

### Application won't start
```bash
pm2 logs rtmp-streaming-app
cd /var/www/rtmp-streaming-app
npm run build
```

### Database connection issues
```bash
# Test connection
psql -h localhost -U streamapp -d streamapp_production

# Check PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

### Nginx issues
```bash
# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Test configuration
sudo nginx -t
```

### Firewall blocking access
```bash
# Check firewall status
sudo ufw status

# Allow specific port
sudo ufw allow 80
sudo ufw allow 443
```

## Useful Commands for Management

### Application Management
```bash
# Restart application
pm2 restart rtmp-streaming-app

# Stop application
pm2 stop rtmp-streaming-app

# View logs
pm2 logs rtmp-streaming-app

# Monitor application
pm2 monit
```

### System Management
```bash
# Check system resources
htop

# Check disk space
df -h

# Check memory usage
free -h

# Check running processes
ps aux | grep node
```

## Success!

Your RTMP streaming application should now be running on Ubuntu. You can access it at:
- `http://your-server-ip` (without SSL)
- `https://your-domain.com` (with SSL)

The application includes:
- Real-time streaming monitoring
- WebSocket connections for live updates
- Stream configuration management
- Console logging with filtering
- Professional dark theme interface
- Mobile-responsive design

For ongoing maintenance, monitor the application with `pm2 monit` and check logs regularly with `pm2 logs rtmp-streaming-app`.