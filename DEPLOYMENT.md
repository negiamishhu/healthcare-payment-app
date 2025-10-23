# Deployment Guide - Healthcare Payment Processing System

## Production Deployment Checklist

### ✅ Pre-Deployment Requirements

- [ ] All features tested and working
- [ ] Environment variables configured
- [ ] Database setup completed
- [ ] SMTP configuration ready
- [ ] Domain and SSL certificate ready
- [ ] Monitoring and logging configured

---

## Deployment Options

### 1. Vercel (Recommended for Next.js)

**Advantages:**
- Optimized for Next.js
- Automatic deployments from Git
- Built-in environment variable management
- Global CDN
- Serverless functions

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Configure Environment Variables**
   - Go to Vercel Dashboard → Project Settings → Environment Variables
   - Add all required variables from `.env.local`

4. **Configure Custom Domain**
   - Add your domain in Vercel Dashboard
   - Update DNS records as instructed

### 2. AWS (EC2 + RDS)

**Steps:**

1. **Launch EC2 Instance**
   - Ubuntu 20.04 LTS
   - t3.medium or larger
   - Security group: HTTP (80), HTTPS (443), SSH (22)

2. **Install Dependencies**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PM2 for process management
   sudo npm install -g pm2
   ```

3. **Deploy Application**
   ```bash
   # Clone repository
   git clone <your-repo-url>
   cd healthcare-payment-app
   
   # Install dependencies
   npm install
   
   # Build application
   npm run build
   
   # Start with PM2
   pm2 start npm --name "healthcare-app" -- start
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

### 3. Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/healthcare-payments
      - NEXTAUTH_SECRET=your-production-secret
      - NEXTAUTH_URL=https://yourdomain.com
      - FROM_EMAIL=noreply@yourdomain.com
    depends_on:
      - mongo

  mongo:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

**Deploy:**
```bash
docker-compose up -d
```

---

## Environment Configuration

### Production Environment Variables

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthcare-payments

# Authentication
NEXTAUTH_SECRET=your-super-secure-secret-key-here
NEXTAUTH_URL=https://yourdomain.com

# Email (Production SMTP)
FROM_EMAIL=noreply@yourdomain.com
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password

# Application
NODE_ENV=production
```

### Security Considerations

1. **Secrets Management**
   - Use strong, unique secrets
   - Rotate secrets regularly
   - Never commit secrets to version control
   - Use environment-specific configurations

2. **Database Security**
   - Use MongoDB Atlas or secure MongoDB instance
   - Enable authentication
   - Configure IP whitelisting
   - Use SSL/TLS connections

3. **Email Security**
   - Use verified sender domains
   - Enable SPF, DKIM, DMARC records
   - Use app-specific passwords for Gmail
   - Monitor email delivery rates

---

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Choose appropriate tier
   - Select region closest to users
   - Enable backup and monitoring

2. **Configure Security**
   - Create database user
   - Set up IP whitelist
   - Enable SSL/TLS

3. **Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/healthcare-payments?retryWrites=true&w=majority
   ```

### Local MongoDB

1. **Install MongoDB**
   ```bash
   # Ubuntu/Debian
   sudo apt install mongodb
   
   # macOS
   brew install mongodb-community
   ```

2. **Start Service**
   ```bash
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

3. **Create Database**
   ```bash
   mongo
   use healthcare-payments
   ```

---

## Monitoring & Logging

### Application Monitoring

1. **PM2 Monitoring** (if using PM2)
   ```bash
   pm2 monit
   pm2 logs
   ```

2. **Health Check Endpoint**
   ```javascript
   // Add to your API
   app.get('/health', (req, res) => {
     res.json({ status: 'ok', timestamp: new Date() });
   });
   ```

3. **External Monitoring**
   - Uptime monitoring (UptimeRobot, Pingdom)
   - Error tracking (Sentry, Bugsnag)
   - Performance monitoring (New Relic, DataDog)

### Logging Configuration

```javascript
// Add to your application
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

---

## Performance Optimization

### Database Optimization

1. **Indexes**
   ```javascript
   // Add to your models
   db.visits.createIndex({ "visitDate": 1 });
   db.visits.createIndex({ "providerId": 1 });
   db.paymentsummaries.createIndex({ "periodStart": 1, "periodEnd": 1 });
   ```

2. **Connection Pooling**
   ```javascript
   // In your database connection
   mongoose.connect(uri, {
     maxPoolSize: 10,
     serverSelectionTimeoutMS: 5000,
     socketTimeoutMS: 45000,
   });
   ```

### Application Optimization

1. **Caching**
   - Implement Redis for session storage
   - Cache payment summaries
   - Use CDN for static assets

2. **Compression**
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

---

## Backup Strategy

### Database Backups

1. **MongoDB Atlas**
   - Automatic daily backups
   - Point-in-time recovery
   - Cross-region backup copies

2. **Manual Backups**
   ```bash
   mongodump --uri="mongodb://localhost:27017/healthcare-payments" --out=backup/
   ```

### Application Backups

1. **Code Repository**
   - Git repository with proper branching
   - Tagged releases
   - Automated deployments

2. **Configuration Backup**
   - Environment variables documented
   - Infrastructure as code (Terraform, CloudFormation)

---

## Security Checklist

- [ ] HTTPS enabled with valid SSL certificate
- [ ] Strong authentication secrets configured
- [ ] Database access restricted and secured
- [ ] SMTP credentials secured
- [ ] Environment variables properly managed
- [ ] Regular security updates applied
- [ ] Monitoring and alerting configured
- [ ] Backup strategy implemented
- [ ] Access logs enabled and monitored

---

## Post-Deployment Testing

### Functional Testing

1. **Authentication Flow**
   - Sign up new user
   - Login/logout
   - Session persistence

2. **Core Features**
   - CSV upload functionality
   - Payment summary generation
   - Email sending and preview

3. **Error Handling**
   - Invalid CSV uploads
   - Network failures
   - Database connection issues

### Performance Testing

1. **Load Testing**
   - Concurrent user sessions
   - Large CSV file uploads
   - Database query performance

2. **Monitoring**
   - Response times
   - Error rates
   - Resource utilization

---

## Maintenance

### Regular Tasks

1. **Weekly**
   - Check application logs
   - Monitor error rates
   - Review performance metrics

2. **Monthly**
   - Update dependencies
   - Review security patches
   - Backup verification

3. **Quarterly**
   - Security audit
   - Performance optimization review
   - Disaster recovery testing

---

## Troubleshooting

### Common Production Issues

1. **High Memory Usage**
   - Check for memory leaks
   - Optimize database queries
   - Implement connection pooling

2. **Slow Response Times**
   - Database query optimization
   - Implement caching
   - CDN configuration

3. **Email Delivery Issues**
   - SMTP configuration verification
   - Sender reputation check
   - DNS record validation

### Emergency Procedures

1. **Application Down**
   - Check server status
   - Review error logs
   - Restart services
   - Rollback if necessary

2. **Database Issues**
   - Check connection status
   - Review database logs
   - Implement failover procedures

3. **Security Incident**
   - Immediate access review
   - Log analysis
   - Incident documentation
   - Security patch application

---

## Support & Maintenance

### Documentation
- Keep README.md updated
- Document any custom configurations
- Maintain API documentation

### Monitoring
- Set up alerts for critical issues
- Regular health checks
- Performance monitoring

### Updates
- Regular dependency updates
- Security patch management
- Feature updates and improvements
