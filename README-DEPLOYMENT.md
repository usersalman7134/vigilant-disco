# Quick Private Server Deployment Guide

## Prerequisites

Your server should have:
- Ubuntu 20.04+ or similar Linux distribution
- At least 4GB RAM and 2 CPU cores
- Root or sudo access
- Domain name (optional but recommended)

## Quick Deployment (Recommended)

### 1. Run the automated deployment script:
```bash
chmod +x deploy.sh
./deploy.sh production
```

This script will:
- Install all required dependencies (Node.js, PostgreSQL, Nginx, PM2)
- Set up the database
- Deploy and configure the application
- Configure reverse proxy and SSL
- Set up monitoring and backups

### 2. Manual Deployment Steps

If you prefer manual deployment, follow these steps:

#### Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Install Nginx
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx

# Install PM2
sudo npm install -g pm2
```

#### Database Setup
```bash
# Create database user and database
sudo -u postgres psql
```
```sql
CREATE USER streamapp WITH PASSWORD 'your_secure_password';
CREATE DATABASE streamapp_production OWNER streamapp;
GRANT ALL PRIVILEGES ON DATABASE streamapp_production TO streamapp;
\q
```

#### Application Deployment
```bash
# Create app directory
sudo mkdir -p /var/www/rtmp-streaming-app
sudo chown $USER:$USER /var/www/rtmp-streaming-app

# Copy application files
cp -r . /var/www/rtmp-streaming-app/
cd /var/www/rtmp-streaming-app

# Install dependencies
npm install --production

# Build application
npm run build

# Create environment file
cat > .env.production << EOF
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://streamapp:your_secure_password@localhost:5432/streamapp_production
PGHOST=localhost
PGPORT=5432
PGUSER=streamapp
PGPASSWORD=your_secure_password
PGDATABASE=streamapp_production
EOF

# Run database migrations
npm run db:push

# Start application with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

#### Configure Nginx
```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/rtmp-streaming-app
```

Copy the configuration from `nginx.conf` file, then:
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/rtmp-streaming-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Setup Firewall
```bash
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

#### SSL Certificate (Optional but recommended)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get certificate (replace with your domain)
sudo certbot --nginx -d your-domain.com
```

## Docker Deployment (Alternative)

For containerized deployment:

```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## Environment Variables

Required environment variables for production:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://username:password@host:port/database
PGHOST=localhost
PGPORT=5432
PGUSER=streamapp
PGPASSWORD=your_secure_password
PGDATABASE=streamapp_production
```

## Monitoring

### Application Monitoring
```bash
# View application status
pm2 status

# View application logs
pm2 logs rtmp-streaming-app

# Monitor in real-time
pm2 monit
```

### System Monitoring
```bash
# Install system monitoring tools
sudo apt install htop iotop -y

# Monitor system resources
htop
```

## Maintenance

### Database Backups
```bash
# Create backup
pg_dump postgresql://streamapp:password@localhost:5432/streamapp_production > backup_$(date +%Y%m%d).sql

# Restore backup
psql postgresql://streamapp:password@localhost:5432/streamapp_production < backup.sql
```

### Application Updates
```bash
# Pull new code
git pull origin main

# Rebuild application
npm run build

# Restart application
pm2 restart rtmp-streaming-app
```

### Log Management
```bash
# View application logs
pm2 logs rtmp-streaming-app

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# View system logs
sudo journalctl -u nginx -f
```

## Security Best Practices

1. **Firewall**: Only open necessary ports (22, 80, 443)
2. **SSL Certificate**: Always use HTTPS in production
3. **Database Security**: Use strong passwords and limit access
4. **Regular Updates**: Keep system and dependencies updated
5. **User Permissions**: Run application with non-root user
6. **Monitoring**: Set up log monitoring and alerting

## Troubleshooting

### Common Issues

**Application won't start:**
```bash
pm2 logs rtmp-streaming-app
```

**Database connection issues:**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test database connection
psql postgresql://streamapp:password@localhost:5432/streamapp_production -c "SELECT version();"
```

**Nginx configuration errors:**
```bash
sudo nginx -t
```

**SSL certificate issues:**
```bash
sudo certbot certificates
sudo certbot renew --dry-run
```

### Performance Optimization

**For high-traffic scenarios:**
- Use load balancer
- Database read replicas
- Redis for caching
- CDN for static assets

**Server optimization:**
- Increase PostgreSQL shared_buffers
- Configure Nginx worker processes
- Set up log rotation
- Monitor memory usage

## Support

- Application health check: `http://your-server/api/health`
- Monitor with: `pm2 monit`
- Check logs: `pm2 logs rtmp-streaming-app`
- System status: `htop`

For production deployments, consider:
- Load balancing with HAProxy
- Database clustering
- Automated backups
- Monitoring with Prometheus/Grafana
- Container orchestration with Kubernetes