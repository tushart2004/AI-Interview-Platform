# Deployment Guide

## Overview
This guide covers deploying the AI Interview Preparation Platform to various cloud platforms.

## Prerequisites
- Complete the backend and frontend setup locally
- Git repository initialized
- Cloud account (Azure, AWS, Heroku, Vercel, etc.)

---

## Option 1: Deploy on Heroku

### Backend Deployment

1. **Login to Heroku**
```bash
heroku login
```

2. **Create Heroku App**
```bash
cd backend
heroku create your-app-name-backend
```

3. **Set Environment Variables**
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set OPENAI_API_KEY=your_openai_key
heroku config:set FRONTEND_URL=https://your-frontend-url.vercel.app
heroku config:set NODE_ENV=production
```

4. **Deploy Backend**
```bash
git push heroku main
```

### Frontend Deployment

1. **Create Heroku App for Frontend**
```bash
cd frontend
heroku create your-app-name-frontend
```

2. **Deploy Frontend**
```bash
npm run build
git push heroku main
```

---

## Option 2: Deploy on Vercel (Recommended for Frontend)

### Frontend on Vercel

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel
```

3. **Set Environment Variables in Vercel Dashboard**
- Go to Project Settings
- Add `REACT_APP_API_URL=https://your-backend-url.herokuapp.com/api`

### Backend on Render (Free Alternative)

1. **Push Backend to GitHub**

2. **Create New Web Service on Render.com**
- Select GitHub repository
- Environment: Node
- Build Command: `npm install`
- Start Command: `npm start`

3. **Add Environment Variables**
- Add all variables from .env

---

## Option 3: Deploy on Azure

### Prerequisites
- Azure CLI installed
- Azure subscription

### Backend Deployment

1. **Create App Service**
```bash
az appservice plan create \
  --name ai-interview-plan \
  --resource-group your-resource-group \
  --sku B1 --is-linux

az webapp create \
  --resource-group your-resource-group \
  --plan ai-interview-plan \
  --name ai-interview-backend \
  --runtime "node|18"
```

2. **Configure Application Settings**
```bash
az webapp config appsettings set \
  --resource-group your-resource-group \
  --name ai-interview-backend \
  --settings MONGODB_URI="your_uri" JWT_SECRET="your_secret" NODE_ENV="production"
```

3. **Deploy Code**
```bash
cd backend
az webapp deployment source config-zip \
  --resource-group your-resource-group \
  --name ai-interview-backend \
  --src deployment.zip
```

### Frontend Deployment

1. **Create Static Web App**
```bash
az staticwebapp create \
  --name ai-interview-frontend \
  --source . \
  --location centralus \
  --branch main \
  --app-location "frontend/build" \
  --resource-group your-resource-group
```

2. **Configure API URL**
Update environment variables in Azure Portal

---

## Option 4: Docker Deployment

### Backend Docker

Create `Dockerfile` in backend:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t ai-interview-backend .
docker run -p 5000:5000 \
  -e MONGODB_URI=your_uri \
  -e JWT_SECRET=your_secret \
  ai-interview-backend
```

### Frontend Docker

Create `Dockerfile` in frontend:
```dockerfile
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://admin:password@mongodb:27017/ai-interview
      JWT_SECRET: your_jwt_secret
      OPENAI_API_KEY: your_openai_key
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://backend:5000/api
    depends_on:
      - backend
```

Run with Docker Compose:
```bash
docker-compose up
```

---

## Option 5: AWS Deployment

### Using AWS Amplify (Easiest)

**Frontend:**
1. Connect GitHub repository to Amplify
2. Configure build settings
3. Add environment variables
4. Deploy automatically on push

**Backend (Using Elastic Beanstalk):**
1. Create Elastic Beanstalk application
2. Configure Node.js environment
3. Set environment variables
4. Deploy code

---

## Post-Deployment Checklist

- [ ] Test all authentication endpoints
- [ ] Verify database connections
- [ ] Test question generation endpoint
- [ ] Check response evaluation functionality
- [ ] Monitor error logs
- [ ] Set up CI/CD pipeline
- [ ] Configure SSL/TLS certificates
- [ ] Set up monitoring and alerts
- [ ] Configure database backups
- [ ] Test email notifications (if applicable)

---

## Environment Variables for Production

```
# Backend
PORT=5000
MONGODB_URI=prod_mongodb_uri
JWT_SECRET=strong_random_secret
JWT_EXPIRE=7d
OPENAI_API_KEY=prod_openai_key
FRONTEND_URL=https://your-frontend-domain.com
NODE_ENV=production

# Frontend
REACT_APP_API_URL=https://your-backend-domain.com/api
REACT_APP_ENV=production
```

---

## Monitoring and Maintenance

### Logging
- Set up centralized logging (Papertrail, LogRocket)
- Monitor error rates and performance
- Set alerts for critical errors

### Database Backups
- Enable automatic backups
- Test restore procedures
- Archive old data periodically

### Performance
- Monitor API response times
- Set up CDN for static assets
- Use caching strategies
- Optimize database queries

### Security
- Enable HTTPS/SSL
- Set up firewall rules
- Use environment variables for secrets
- Regular security audits
- Keep dependencies updated

---

## Scaling Strategies

1. **Horizontal Scaling**
   - Use load balancers
   - Deploy multiple backend instances
   - Use database replication

2. **Caching**
   - Implement Redis for session management
   - Cache frequently accessed questions
   - Client-side caching strategies

3. **Database Optimization**
   - Create appropriate indexes
   - Archive old data
   - Use sharding for large datasets

4. **Content Delivery**
   - Use CDN for static files
   - Compress resources
   - Optimize images

---

## Rollback Procedures

1. Keep previous versions available
2. Document rollback steps
3. Test rollback process
4. Have database backup before updating

---

## Support and Troubleshooting

### Common Issues

**API Connection Errors**
- Check CORS configuration
- Verify environment variables
- Check network connectivity

**Database Connection Issues**
- Verify MongoDB connection string
- Check firewall rules
- Confirm database credentials

**Performance Issues**
- Check database indexes
- Monitor API response times
- Optimize queries

For more help, check the documentation files or contact the development team.
