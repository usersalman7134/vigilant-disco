# One-Command Ubuntu Installation

## Quick Install (Recommended)

Run this single command on your Ubuntu server to automatically install everything:

```bash
curl -sSL https://raw.githubusercontent.com/your-username/rtmp-streaming-app/main/install.sh | bash
```

## What It Does

The installation script automatically:

✅ **Checks system compatibility** (Ubuntu 20.04+)  
✅ **Installs all dependencies** (Node.js 20, PostgreSQL, Nginx, PM2)  
✅ **Clones your repository** from Git  
✅ **Sets up the database** with secure user and permissions  
✅ **Builds and deploys** your application  
✅ **Configures reverse proxy** with Nginx  
✅ **Sets up SSL certificate** (optional with Let's Encrypt)  
✅ **Configures firewall** and security settings  
✅ **Creates automated backups** and monitoring  
✅ **Runs health checks** to verify everything works  

## Prerequisites

- Ubuntu 20.04+ server
- At least 4GB RAM and 2 CPU cores  
- SSH access with sudo privileges
- Optional: Domain name for SSL

## During Installation

The script will ask you for:
1. **Domain name** (or leave blank to use server IP)
2. **Database password** (secure password for your database)
3. **Git repository URL** (or use default)
4. **SSL setup** (y/n - only if you have a domain)

## Installation Time

- **Total time**: 15-30 minutes
- **Mostly automated**: Downloads and installations
- **User input**: 2-3 minutes for configuration

## After Installation

Your application will be available at:
- **HTTP**: `http://your-server-ip` or `http://your-domain.com`
- **HTTPS**: `https://your-domain.com` (if SSL enabled)

## Management Commands

```bash
# View application status
pm2 status

# View live logs
pm2 logs rtmp-streaming-app

# Restart application
pm2 restart rtmp-streaming-app

# Monitor system resources
pm2 monit

# Run database backup
~/backup-rtmp-streaming-app.sh
```

## Manual Installation

If you prefer step-by-step manual installation, see [UBUNTU-DEPLOYMENT-STEPS.md](UBUNTU-DEPLOYMENT-STEPS.md)

## Docker Installation

For containerized deployment, see [docker-compose.prod.yml](docker-compose.prod.yml)

## Troubleshooting

### If installation fails:
1. Check error messages in the terminal
2. Re-run the script after fixing issues
3. Check individual service status:
   ```bash
   sudo systemctl status nginx
   sudo systemctl status postgresql
   pm2 status
   ```

### Common issues:
- **Permission denied**: Make sure you're not running as root
- **Port conflicts**: Ensure ports 80, 443, 3000, 5432 are available
- **Domain issues**: Verify DNS settings point to your server
- **SSL fails**: Check domain configuration and DNS propagation

### Get help:
```bash
# Check application logs
pm2 logs rtmp-streaming-app

# Check system logs
sudo journalctl -f

# Test application health
curl http://localhost:3000/api/health
```

## Repository Setup for Git Installation

To use this installer with your own repository:

1. **Fork or clone this repository**
2. **Update the repository URL** in `install.sh`:
   ```bash
   REPO_URL="https://github.com/your-username/rtmp-streaming-app.git"
   ```
3. **Commit and push** your changes
4. **Update the curl command** with your repository URL:
   ```bash
   curl -sSL https://raw.githubusercontent.com/your-username/rtmp-streaming-app/main/install.sh | bash
   ```

## Security Notes

- Script runs with user privileges (not root)
- Database uses secure password authentication
- Firewall configured to only allow necessary ports
- SSL certificate automatically configured if domain provided
- Regular security updates recommended

## Production Readiness

The installer creates a production-ready deployment with:
- Process management with PM2
- Reverse proxy with Nginx
- Database with proper user permissions
- Automated backups and log rotation
- SSL/TLS encryption support
- Security headers and rate limiting
- Health monitoring and alerts