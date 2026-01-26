# Stock Management System - Backend Setup Steps

## Framework Choice: NestJS

**Why NestJS over Express:**
1. Built-in TypeScript support with decorators
2. Modular architecture matches our domain structure
3. Dependency injection for testability
4. Built-in validation with class-validator
5. Swagger/OpenAPI integration
6. Guards, interceptors, pipes out of the box
7. Enterprise-ready patterns
8. Strong Oracle/TypeORM integration

---

## Setup Steps

### 1. Initialize NestJS Project
- Install NestJS CLI globally
- Create new project with strict TypeScript configuration
- Select pnpm as package manager

### 2. Configure TypeScript
- Enable strict mode
- Configure path aliases (@modules, @common, @config)
- Set target to ES2022 for modern features

### 3. Install Core Dependencies
- @nestjs/config for environment management
- @nestjs/swagger for API documentation
- class-validator and class-transformer for validation
- bcrypt for password hashing
- uuid for unique identifiers

### 4. Install Authentication Dependencies
- @nestjs/passport and passport
- passport-jwt and passport-local strategies
- @nestjs/jwt for token generation
- cookie-parser for refresh token handling

### 5. Install Database Dependencies
- oracledb official driver
- typeorm and @nestjs/typeorm
- Configure Oracle Instant Client path

### 6. Install Caching Dependencies
- @nestjs/cache-manager
- cache-manager-redis-store
- ioredis for Redis connection

### 7. Install Queue Dependencies
- @nestjs/bull for background jobs
- bull Redis-based queue

### 8. Configure ESLint
- Install @typescript-eslint packages
- Configure Prettier integration
- Add NestJS-specific rules
- Set up pre-commit hooks with husky

### 9. Configure Prettier
- Set printWidth to 100
- Use single quotes
- Configure trailing commas

### 10. Create Environment Configuration
- Create .env.example with all required variables
- Database: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_SERVICE_NAME
- JWT: JWT_SECRET, JWT_EXPIRES_IN, JWT_REFRESH_SECRET, JWT_REFRESH_EXPIRES_IN
- Redis: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
- App: PORT, NODE_ENV, CORS_ORIGIN

### 11. Set Up Configuration Module
- Create app.config.ts with validation schema
- Use @nestjs/config ConfigModule
- Validate required environment variables on startup
- Create typed configuration getters

### 12. Set Up Database Module
- Create TypeORM configuration
- Configure Oracle connection pool
- Set up connection retry logic
- Enable query logging in development

### 13. Create Health Check Endpoint
- Install @nestjs/terminus
- Add database health indicator
- Add Redis health indicator
- Expose /health endpoint

### 14. Set Up Logging
- Install winston and nest-winston
- Configure log levels per environment
- Set up structured JSON logging
- Add request ID to all logs

### 15. Create Common Module
- Create base entity with audit columns
- Create pagination utilities
- Create response interceptor
- Create exception filters

### 16. Configure Swagger
- Enable Swagger in development
- Add JWT authentication to Swagger
- Document all endpoints with decorators
- Generate OpenAPI spec file

### 17. Set Up Project Scripts
- dev: Start with hot reload
- build: Compile TypeScript
- start:prod: Run compiled code
- test: Run unit tests
- test:e2e: Run integration tests
- lint: Run ESLint
- format: Run Prettier
- migration:generate: Generate TypeORM migration
- migration:run: Run migrations
- seed: Run database seeds

### 18. Create Docker Configuration
- Create Dockerfile with multi-stage build
- Create .dockerignore
- Configure Oracle Instant Client in container
- Set up health check in container

### 19. Verify Setup
- Run application in development mode
- Test health check endpoint
- Verify database connection
- Check Swagger documentation at /api/docs
