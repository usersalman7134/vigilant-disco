# RTMP Streaming Application - Private Server Deployment Guide

## Overview
This guide covers deploying your RTMP streaming application to a private server with production-ready configuration.

## Prerequisites

### Server Requirements
- **OS**: Ubuntu 20.04+ or CentOS 8+ (recommended)
- **CPU**: 2+ cores (4+ cores for heavy streaming)
- **RAM**: 4GB minimum (8GB+ recommended)
- **Storage**: 20GB+ SSD
- **Network**: High bandwidth connection (100Mbps+ recommended)

### Software Dependencies
- Node.js 18+ 
- PostgreSQL 13+
- Nginx (for reverse proxy)
- PM2 (for process management)
- SSL certificate (Let's Encrypt recommended)

## Step 1: Server Setup

### 1.1 Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### 1.2 Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 1.3 Install PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 1.4 Install Nginx
```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 1.5 Install PM2
```bash
sudo npm install -g pm2
```

## Step 2: Database Setup

### 2.1 Create Database User
```bash
sudo -u postgres psql
```

```sql
CREATE USER streamapp WITH PASSWORD 'your_secure_password';
CREATE DATABASE streamapp_production OWNER streamapp;
GRANT ALL PRIVILEGES ON DATABASE streamapp_production TO streamapp;
\q
```

### 2.2 Configure PostgreSQL (Optional - for remote access)
```bash
sudo nano /etc/postgresql/*/main/postgresql.conf
```
Uncomment and modify:
```
listen_addresses = 'localhost'  # or '*' for all interfaces
```

```bash
sudo nano /etc/postgresql/*/main/pg_hba.conf
```
Add:
```
local   streamapp_production    streamapp                     md5
```

## Step 3: Application Deployment

### 3.1 Clone/Upload Application
```bash
# Option 1: Git clone (if you have a repository)
git clone https://github.com/yourusername/rtmp-streaming-app.git
cd rtmp-streaming-app

# Option 2: Upload files via SCP
scp -r ./your-project-folder user@your-server:/var/www/rtmp-streaming-app
```

### 3.2 Install Dependencies
```bash
cd /var/www/rtmp-streaming-app
npm install --production
```

### 3.3 Build Application
```bash
npm run build
```

### 3.4 Environment Configuration
Create production environment file:
```bash
nano .env.production
```

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://streamapp:your_secure_password@localhost:5432/streamapp_production
PGHOST=localhost
PGPORT=5432
PGUSER=streamapp
PGPASSWORD=your_secure_password
PGDATABASE=streamapp_production
```

### 3.5 Database Migration
```bash
npm run db:push
```

## Step 4: Process Management with PM2

### 4.1 Create PM2 Ecosystem File
```bash
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'rtmp-streaming-app',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

### 4.2 Start Application
```bash
mkdir logs
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

## Step 5: Nginx Reverse Proxy

### 5.1 Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/rtmp-streaming-app
```

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Serve static files
    location /assets {
        alias /var/www/rtmp-streaming-app/dist/assets;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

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

### 5.2 Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/rtmp-streaming-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Step 6: SSL Certificate (Let's Encrypt)

### 6.1 Install Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 6.2 Obtain Certificate
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### 6.3 Auto-renewal
```bash
sudo crontab -e
```
Add:
```
0 12 * * * /usr/bin/certbot renew --quiet
```

## Step 7: Firewall Configuration

```bash
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## Step 8: Monitoring and Logs

### 8.1 View Application Logs
```bash
pm2 logs rtmp-streaming-app
```

### 8.2 Monitor Application
```bash
pm2 monit
```

### 8.3 System Monitoring
```bash
# Install htop for system monitoring
sudo apt install htop -y

# View application status
pm2 status
```

## Step 9: Backup Strategy

### 9.1 Database Backup Script
```bash
nano backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/rtmp-streaming-app"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump -h localhost -U streamapp streamapp_production > $BACKUP_DIR/db_backup_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete
```

```bash
chmod +x backup-db.sh
```

### 9.2 Automated Backups
```bash
sudo crontab -e
```
Add:
```
0 2 * * * /var/www/rtmp-streaming-app/backup-db.sh
```

## Step 10: Performance Optimization

### 10.1 Node.js Optimization
In your ecosystem.config.js:
```javascript
env_production: {
  NODE_ENV: 'production',
  PORT: 3000,
  NODE_OPTIONS: '--max-old-space-size=2048'
}
```

### 10.2 PostgreSQL Optimization
```bash
sudo nano /etc/postgresql/*/main/postgresql.conf
```

```
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
```

### 10.3 Nginx Optimization
```nginx
# Add to nginx.conf
worker_processes auto;
worker_connections 1024;

gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
```

## Security Checklist

- [ ] Database uses strong passwords
- [ ] SSL certificate installed and configured
- [ ] Firewall configured (only necessary ports open)
- [ ] Regular security updates scheduled
- [ ] Application logs monitored
- [ ] Database backups automated
- [ ] PM2 configured for auto-restart
- [ ] Nginx security headers configured

## Troubleshooting

### Common Issues

1. **Application won't start**
   ```bash
   pm2 logs rtmp-streaming-app
   ```

2. **Database connection issues**
   ```bash
   sudo -u postgres psql -c "SELECT version();"
   ```

3. **Nginx configuration errors**
   ```bash
   sudo nginx -t
   ```

4. **SSL certificate issues**
   ```bash
   sudo certbot certificates
   ```

### Performance Monitoring
```bash
# Monitor system resources
htop

# Monitor application
pm2 monit

# Check database performance
sudo -u postgres psql streamapp_production -c "SELECT * FROM pg_stat_activity;"
```

## Additional Considerations

### For High-Traffic Deployment
- Use load balancer (HAProxy/Nginx)
- Database read replicas
- Redis for session management
- CDN for static assets
- Horizontal scaling with Docker/Kubernetes

### For RTMP Streaming
Consider integrating with:
- FFmpeg for video processing
- RTMP servers (Nginx-RTMP, SRS)
- Video storage solutions (AWS S3, local storage)
- CDN for video delivery

## Support
- Check application logs: `pm2 logs`
- Monitor system: `htop` and `pm2 monit`
- Database issues: Check PostgreSQL logs in `/var/log/postgresql/`
- Nginx issues: Check logs in `/var/log/nginx/`