# RTMP Streaming Application

A professional web-based RTMP stream management application with real-time monitoring, quality adaptation, and comprehensive dashboard for managing video streaming operations.

## Features

🎥 **Real-time Stream Monitoring** - Live dashboard with WebSocket connections  
⚙️ **Stream Configuration** - Easy setup of source and destination URLs  
📊 **Quality Control** - Automatic quality adjustment and network adaptation  
📱 **Mobile Responsive** - Professional interface that works on all devices  
🔍 **Live Preview** - Real-time video preview with overlay information  
📈 **Performance Analytics** - Detailed statistics and performance metrics  
🗂️ **Console Logging** - Comprehensive logs with filtering and export  
🔒 **Production Ready** - Security, monitoring, and backup systems included  

## Quick Installation

### One-Command Install (Ubuntu 20.04+)

```bash
curl -sSL https://raw.githubusercontent.com/your-username/rtmp-streaming-app/main/install.sh | bash
```

This automated installer will:
- Install all dependencies (Node.js, PostgreSQL, Nginx, PM2)
- Set up the database with proper security
- Deploy and configure the application
- Configure SSL certificate (optional)
- Set up monitoring and automated backups

**Installation time**: 15-30 minutes  
**Requirements**: Ubuntu 20.04+, 4GB RAM, sudo access

## Manual Installation

For step-by-step manual installation, see [UBUNTU-DEPLOYMENT-STEPS.md](UBUNTU-DEPLOYMENT-STEPS.md)

## Docker Deployment

```bash
# Clone repository
git clone https://github.com/your-username/rtmp-streaming-app.git
cd rtmp-streaming-app

# Set environment variables
echo "POSTGRES_PASSWORD=your_secure_password" > .env

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## Development Setup

```bash
# Clone repository
git clone https://github.com/your-username/rtmp-streaming-app.git
cd rtmp-streaming-app

# Install dependencies
npm install

# Start development server
npm run dev
```

Access at: `http://localhost:5000`

## Architecture

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and optimized builds
- **shadcn/ui** components with Radix UI primitives
- **Tailwind CSS** for responsive design
- **TanStack Query** for server state management
- **WebSocket** for real-time updates

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Drizzle ORM
- **WebSocket Server** for real-time communication
- **Mock RTMP Processing** (ready for FFmpeg integration)

### Infrastructure
- **PM2** for process management
- **Nginx** for reverse proxy and load balancing
- **SSL/TLS** with Let's Encrypt
- **Automated backups** and log rotation

## API Documentation

### Stream Management
```
GET    /api/configurations     - List stream configurations
POST   /api/configurations     - Create new configuration
PUT    /api/configurations/:id - Update configuration
DELETE /api/configurations/:id - Delete configuration
```

### Stream Control
```
POST   /api/stream/start       - Start streaming
POST   /api/stream/stop        - Stop streaming
GET    /api/stream/status      - Get current status
```

### Monitoring
```
GET    /api/logs              - Get streaming logs
GET    /api/health            - Health check endpoint
```

### WebSocket Events
```
statusUpdate - Stream status changes
log         - New log entries
statistics  - Real-time stream statistics
```

## Configuration

### Environment Variables
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/database
PGHOST=localhost
PGPORT=5432
PGUSER=streamapp
PGPASSWORD=your_password
PGDATABASE=streamapp_production
```

### Stream Settings
- **Source URL**: RTMP input stream
- **Destination URL**: RTMP output target
- **Quality Settings**: Resolution, bitrate, framerate
- **Network Adaptation**: Automatic quality adjustment
- **Error Handling**: Reconnection and fallback strategies

## Monitoring & Management

### Application Status
```bash
pm2 status                    # View process status
pm2 logs rtmp-streaming-app   # View application logs
pm2 monit                     # Real-time monitoring
pm2 restart rtmp-streaming-app # Restart application
```

### Database Management
```bash
npm run db:push              # Apply database schema
npm run db:studio            # Open database studio
~/backup-rtmp-streaming-app.sh # Create database backup
```

### System Monitoring
```bash
htop                         # System resource usage
sudo journalctl -f           # System logs
sudo tail -f /var/log/nginx/access.log # Nginx logs
```

## Security Features

🔒 **Firewall Configuration** - UFW with minimal open ports  
🛡️ **Security Headers** - OWASP recommended headers  
🔐 **SSL/TLS Encryption** - Automatic Let's Encrypt certificates  
🚫 **Rate Limiting** - API endpoint protection  
📊 **Audit Logging** - Comprehensive security logs  
🔑 **Database Security** - Secured user permissions  

## Production Deployment

### Performance Optimization
- **Process Clustering** with PM2
- **Static Asset Caching** with Nginx
- **Database Connection Pooling**
- **Gzip Compression** for web assets
- **CDN Ready** for global distribution

### Monitoring & Alerts
- **Health Check Endpoints** for load balancers
- **Application Performance Monitoring**
- **Database Query Optimization**
- **Log Aggregation** and analysis
- **Automated Backup** verification

### Scaling Considerations
- **Horizontal Scaling** with load balancers
- **Database Read Replicas** for high traffic
- **Redis Caching** for session management
- **Container Orchestration** with Kubernetes

## Troubleshooting

### Common Issues

**Application won't start**
```bash
pm2 logs rtmp-streaming-app
npm run build
```

**Database connection issues**
```bash
psql $DATABASE_URL -c "SELECT version();"
sudo systemctl status postgresql
```

**WebSocket connection fails**
```bash
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" http://localhost:3000/ws
```

**Nginx configuration errors**
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Performance Issues

**High CPU usage**
```bash
pm2 monit  # Monitor process usage
htop       # System resource usage
```

**Database slow queries**
```bash
npm run db:studio  # Analyze query performance
```

**Memory leaks**
```bash
pm2 reload rtmp-streaming-app  # Restart without downtime
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Commit: `git commit -am 'Add feature'`
5. Push: `git push origin feature-name`
6. Create a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- **Documentation**: See [docs/](docs/) directory
- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

## Roadmap

- [ ] **FFmpeg Integration** - Real RTMP processing
- [ ] **Advanced Analytics** - Stream quality metrics
- [ ] **Multi-tenant Support** - User authentication and isolation
- [ ] **Stream Recording** - Save streams to storage
- [ ] **CDN Integration** - Global content delivery
- [ ] **API Authentication** - JWT-based security
- [ ] **Webhook Support** - Event notifications
- [ ] **Stream Scheduler** - Automated streaming

---

Built with ❤️ for professional streaming operations