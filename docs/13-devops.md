# Stock Management System - DevOps Plan

## 1. DOCKER CONFIGURATION

### 1.1 Docker Compose for Local Development

```yaml
# docker-compose.yml
version: '3.8'

services:
  # Node.js API
  api:
    build:
      context: ./apps/api
      dockerfile: ../../infra/docker/api.Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DB_HOST=host.docker.internal
      - DB_PORT=1521
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_SERVICE_NAME=${DB_SERVICE}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
    depends_on:
      - redis
    volumes:
      - ./apps/api/src:/app/src
    networks:
      - stock-network

  # React Frontend
  web:
    build:
      context: ./apps/web
      dockerfile: ../../infra/docker/web.Dockerfile
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:3000/api/v1
    volumes:
      - ./apps/web/src:/app/src
    networks:
      - stock-network

  # Python Analytics Service
  analytics:
    build:
      context: ./apps/analytics
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=host.docker.internal
      - DB_PORT=1521
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_SERVICE_NAME=${DB_SERVICE}
    volumes:
      - ./apps/analytics/app:/app/app
    networks:
      - stock-network

  # Redis Cache
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - stock-network

  # Nginx Reverse Proxy (optional for local)
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./infra/docker/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - api
      - web
    networks:
      - stock-network

networks:
  stock-network:
    driver: bridge

volumes:
  redis-data:
```

### 1.2 API Dockerfile

```dockerfile
# infra/docker/api.Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Install Oracle Instant Client dependencies
RUN apk add --no-cache libaio libnsl libc6-compat

COPY package*.json ./
COPY pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# Production stage
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache libaio libnsl libc6-compat

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "dist/main.js"]
```

### 1.3 Web Dockerfile

```dockerfile
# infra/docker/web.Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# Production stage - serve with nginx
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

## 2. ENVIRONMENT MANAGEMENT

### 2.1 Environment Files Structure

```
├── .env.example          # Template with all variables
├── .env.development      # Local development (gitignored)
├── .env.staging          # Staging environment
├── .env.production       # Production (secrets in vault)
```

### 2.2 Environment Variables

```env
# .env.example

# Application
NODE_ENV=development
PORT=3000
APP_NAME=StockMS
APP_URL=http://localhost:3000

# Database (Oracle)
DB_HOST=db.freesql.com
DB_PORT=1521
DB_SERVICE_NAME=23ai_34ui2
DB_USER=
DB_PASSWORD=
DB_POOL_MIN=2
DB_POOL_MAX=10

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# External APIs
EXCHANGE_API_URL=https://api.exchangerate.host
EXCHANGE_API_KEY=

# Logging
LOG_LEVEL=debug
LOG_FORMAT=pretty

# Email (optional)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
```

### 2.3 Secrets Management

| Environment | Method |
|-------------|--------|
| Development | .env files (gitignored) |
| Staging | GitHub Secrets + Environment |
| Production | HashiCorp Vault / AWS Secrets Manager |

---

## 3. CI PIPELINE

### 3.1 GitHub Actions CI

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  # Lint and Type Check
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Install pnpm
        run: npm install -g pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint API
        run: pnpm --filter api lint

      - name: Lint Web
        run: pnpm --filter web lint

      - name: Type check API
        run: pnpm --filter api type-check

      - name: Type check Web
        run: pnpm --filter web type-check

  # Unit Tests
  test-api:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Install pnpm
        run: npm install -g pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run API unit tests
        run: pnpm --filter api test:cov

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./apps/api/coverage/lcov.info
          flags: api

  test-web:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Install pnpm
        run: npm install -g pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run Web tests
        run: pnpm --filter web test:cov

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./apps/web/coverage/lcov.info
          flags: web

  # Build
  build:
    runs-on: ubuntu-latest
    needs: [test-api, test-web]
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Install pnpm
        run: npm install -g pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build API
        run: pnpm --filter api build

      - name: Build Web
        run: pnpm --filter web build

      - name: Upload API artifact
        uses: actions/upload-artifact@v4
        with:
          name: api-dist
          path: apps/api/dist

      - name: Upload Web artifact
        uses: actions/upload-artifact@v4
        with:
          name: web-dist
          path: apps/web/dist
```

---

## 4. CD PIPELINE

### 4.1 Staging Deployment

```yaml
# .github/workflows/cd-staging.yml
name: Deploy to Staging

on:
  push:
    branches: [develop]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push API image
        uses: docker/build-push-action@v5
        with:
          context: ./apps/api
          file: ./infra/docker/api.Dockerfile
          push: true
          tags: ghcr.io/${{ github.repository }}/api:staging

      - name: Build and push Web image
        uses: docker/build-push-action@v5
        with:
          context: ./apps/web
          file: ./infra/docker/web.Dockerfile
          push: true
          tags: ghcr.io/${{ github.repository }}/web:staging

      - name: Deploy to staging server
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: ${{ secrets.STAGING_USER }}
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /opt/stock-management
            docker-compose -f docker-compose.staging.yml pull
            docker-compose -f docker-compose.staging.yml up -d
            docker system prune -f
```

### 4.2 Production Deployment

```yaml
# .github/workflows/cd-production.yml
name: Deploy to Production

on:
  release:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push API image
        uses: docker/build-push-action@v5
        with:
          context: ./apps/api
          file: ./infra/docker/api.Dockerfile
          push: true
          tags: |
            ghcr.io/${{ github.repository }}/api:${{ github.ref_name }}
            ghcr.io/${{ github.repository }}/api:latest

      - name: Build and push Web image
        uses: docker/build-push-action@v5
        with:
          context: ./apps/web
          file: ./infra/docker/web.Dockerfile
          push: true
          tags: |
            ghcr.io/${{ github.repository }}/web:${{ github.ref_name }}
            ghcr.io/${{ github.repository }}/web:latest

      - name: Deploy to production
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets.PROD_HOST }}
          username: ${{ secrets.PROD_USER }}
          key: ${{ secrets.PROD_SSH_KEY }}
          script: |
            cd /opt/stock-management
            ./scripts/deploy.sh ${{ github.ref_name }}
```

---

## 5. MONITORING & LOGGING

### 5.1 Monitoring Stack

| Tool | Purpose | Setup |
|------|---------|-------|
| **Prometheus** | Metrics collection | Docker container |
| **Grafana** | Dashboards & visualization | Docker container |
| **Loki** | Log aggregation | Docker container |
| **AlertManager** | Alerting | Integrated with Prometheus |

### 5.2 Key Metrics to Monitor

#### Application Metrics
- [ ] Request rate (requests/second)
- [ ] Response time (p50, p95, p99)
- [ ] Error rate (4xx, 5xx)
- [ ] Active connections
- [ ] Queue depth

#### Database Metrics
- [ ] Connection pool usage
- [ ] Query execution time
- [ ] Transaction rate
- [ ] Deadlock count

#### Infrastructure Metrics
- [ ] CPU usage
- [ ] Memory usage
- [ ] Disk I/O
- [ ] Network I/O

### 5.3 Logging Configuration

```typescript
// winston configuration
{
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp(),
    json()
  ),
  defaultMeta: {
    service: 'stock-api',
    version: process.env.APP_VERSION
  },
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' })
  ]
}
```

### 5.4 Alert Rules

| Alert | Condition | Severity | Action |
|-------|-----------|----------|--------|
| High Error Rate | >5% 5xx in 5min | Critical | Page on-call |
| Slow Response | p95 >2s for 10min | Warning | Slack notification |
| DB Connection Pool | >80% used | Warning | Slack notification |
| Memory Usage | >85% | Warning | Slack notification |
| Disk Space | >90% | Critical | Page on-call |

---

## 6. DEVOPS CHECKLIST

### Pre-Deployment
- [ ] All tests passing
- [ ] Code review approved
- [ ] Security scan passed
- [ ] Environment variables configured
- [ ] Database migrations ready

### Deployment
- [ ] Create deployment tag
- [ ] Backup database
- [ ] Deploy to staging
- [ ] Run smoke tests
- [ ] Deploy to production (blue-green)
- [ ] Verify health checks
- [ ] Monitor error rates

### Post-Deployment
- [ ] Verify all services healthy
- [ ] Check log for errors
- [ ] Run basic functionality tests
- [ ] Update documentation
- [ ] Notify stakeholders

---

## 7. RECOMMENDED TOOLS SUMMARY

| Category | Tool | Purpose |
|----------|------|---------|
| Containerization | Docker | Application containers |
| Orchestration | Docker Compose | Local development |
| CI/CD | GitHub Actions | Automated pipelines |
| Registry | GitHub Container Registry | Image storage |
| Monitoring | Prometheus + Grafana | Metrics & dashboards |
| Logging | Loki + Promtail | Log aggregation |
| Alerting | AlertManager + Slack | Incident notification |
| Secrets | GitHub Secrets / Vault | Credentials management |
