# Stock Management System - Architecture & Tech Stack

## 1. ARCHITECTURE OPTIONS

### Option A: Monolithic Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      LOAD BALANCER                          │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                   MONOLITH SERVER                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Node.js + Express/NestJS                │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │   │
│  │  │   Auth   │ │ Inventory│ │  Orders  │ │Reports │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                    ORACLE DATABASE                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   REACT FRONTEND (SPA)                      │
│               Served via CDN / Static Host                  │
└─────────────────────────────────────────────────────────────┘
```

**Pros:**
- Simpler deployment
- Easier debugging
- Lower operational complexity
- Single codebase
- Faster initial development

**Cons:**
- Scaling requires replicating entire app
- Single point of failure
- Harder to scale specific modules
- Technology lock-in

---

### Option B: Monorepo with Services (Modular Monolith)

```
┌─────────────────────────────────────────────────────────────┐
│                      LOAD BALANCER                          │
└──────────┬─────────────────────────────────┬────────────────┘
           │                                 │
┌──────────▼──────────┐         ┌────────────▼────────────────┐
│   NODE.JS API       │         │   PYTHON ANALYTICS          │
│   (NestJS + TS)     │         │   (FastAPI)                 │
│                     │         │                             │
│ • Auth              │         │ • Report Generation         │
│ • Users/Roles       │         │ • Data Analysis             │
│ • Items             │         │ • Forecasting               │
│ • Warehouses        │         │ • Heavy Computations        │
│ • Orders            │         │                             │
│ • Inventory         │         │                             │
│ • Real-time Events  │         │                             │
└──────────┬──────────┘         └────────────┬────────────────┘
           │                                 │
           └─────────────┬───────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    ORACLE DATABASE                          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Schema: Stock, Orders, Users, Audit, Reports       │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      REDIS CACHE                            │
│        (Sessions, Stock Cache, Rate Limiting)               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   REACT FRONTEND (SPA)                      │
│              (Vite + TypeScript + Material UI)              │
└─────────────────────────────────────────────────────────────┘
```

**Pros:**
- Independent scaling of analytics
- Python excels at data processing
- Shared types across services
- Can evolve to microservices
- Best tool for each job

**Cons:**
- More complex deployment
- Inter-service communication
- Distributed debugging
- Higher DevOps overhead

---

## 2. SELECTED ARCHITECTURE: Option B (Monorepo with Services)

### Rationale:

1. **Separation of Concerns**: Heavy report generation and analytics won't block main API
2. **Technology Fit**: Python is superior for data analysis, forecasting, and complex calculations
3. **Scalability**: Can scale analytics independently during report generation peaks
4. **Future-Proof**: Easy to extract more services if needed
5. **Shared Code**: Monorepo allows shared types and utilities
6. **Oracle Compatibility**: Both Node.js and Python have good Oracle drivers

---

## 3. TECHNOLOGY STACK

### 3.1 Backend - Main API (Node.js)

| Component | Technology | Justification |
|-----------|------------|---------------|
| Runtime | Node.js 20 LTS | Stable, async I/O, large ecosystem |
| Framework | NestJS | Structured, TypeScript-first, enterprise-ready |
| Language | TypeScript 5.x | Type safety, better IDE support, fewer bugs |
| ORM | TypeORM | Oracle support, decorators, migrations |
| Oracle Driver | oracledb | Official Oracle driver for Node.js |
| Validation | class-validator | Decorator-based, integrates with NestJS |
| Auth | Passport.js + JWT | Industry standard, flexible |
| API Docs | Swagger/OpenAPI | Auto-generated from decorators |
| Caching | Redis (ioredis) | Fast, reliable, pub/sub support |
| Queue | Bull (Redis-based) | Background jobs, retries |
| WebSocket | Socket.io | Real-time updates |

### 3.2 Backend - Analytics Service (Python)

| Component | Technology | Justification |
|-----------|------------|---------------|
| Runtime | Python 3.11+ | Latest features, performance |
| Framework | FastAPI | Async, auto-docs, type hints |
| Oracle Driver | oracledb | Official Oracle driver |
| Data Processing | Pandas | Industry standard for data |
| Reports | ReportLab, openpyxl | PDF and Excel generation |
| Scheduling | APScheduler | In-process scheduling |

### 3.3 Frontend (React)

| Component | Technology | Justification |
|-----------|------------|---------------|
| Build Tool | Vite | Fast dev server, HMR |
| Language | TypeScript | Type safety, shared types |
| Framework | React 18 | Component model, hooks |
| UI Library | Material UI (MUI) | Complete, accessible, customizable |
| State | React Query + Zustand | Server state + client state |
| Routing | React Router 6 | Standard, nested routes |
| Forms | React Hook Form | Performance, validation |
| Charts | Recharts | React-native, composable |
| Tables | TanStack Table | Headless, powerful |
| HTTP | Axios | Interceptors, cancellation |
| Date | Day.js | Lightweight, immutable |

### 3.4 Infrastructure

| Component | Technology | Justification |
|-----------|------------|---------------|
| Database | Oracle 23ai Free | Required, feature-rich |
| Cache | Redis 7 | Sessions, caching, queues |
| Container | Docker | Consistent environments |
| Orchestration | Docker Compose (dev) | Local development |
| CI/CD | GitHub Actions | Integrated, free tier |
| Monitoring | Prometheus + Grafana | Open source, powerful |
| Logging | Winston + ELK | Structured logging |

---

## 4. HIGH-LEVEL SYSTEM DIAGRAM

```
                                    ┌──────────────────┐
                                    │   USERS          │
                                    │  (Browser/App)   │
                                    └────────┬─────────┘
                                             │ HTTPS
                                    ┌────────▼─────────┐
                                    │   NGINX          │
                                    │   (Reverse Proxy)│
                                    └────────┬─────────┘
                           ┌─────────────────┼─────────────────┐
                           │                 │                 │
                  ┌────────▼───────┐ ┌───────▼───────┐ ┌───────▼───────┐
                  │  REACT SPA     │ │  NODE.JS API  │ │ PYTHON        │
                  │  (Static)      │ │  (NestJS)     │ │ ANALYTICS     │
                  │                │ │  Port: 3000   │ │ Port: 8000    │
                  │  /app/*        │ │  /api/*       │ │ /analytics/*  │
                  └────────────────┘ └───────┬───────┘ └───────┬───────┘
                                             │                 │
                           ┌─────────────────┴─────────────────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
     ┌────────▼────┐ ┌─────▼─────┐ ┌────▼────────────┐
     │   REDIS     │ │  ORACLE   │ │  FILE STORAGE   │
     │   Cache     │ │  DATABASE │ │  (Reports/Images)│
     │   Sessions  │ │  23ai Free│ │                 │
     │   Queues    │ │           │ │                 │
     └─────────────┘ └───────────┘ └─────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    BACKGROUND SERVICES                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Job Queue    │  │ Scheduler    │  │ Email Service        │  │
│  │ (Bull)       │  │ (APScheduler)│  │ (SendGrid/SMTP)      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                            │
│  ┌──────────────┐  ┌──────────────┐                            │
│  │ Currency API │  │ Monitoring   │                            │
│  │ (Exchange)   │  │ (Prometheus) │                            │
│  └──────────────┘  └──────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                      STOCK MOVEMENT FLOW                        │
└─────────────────────────────────────────────────────────────────┘

  User Action          API Processing           Database
  ──────────          ──────────────           ────────
       │                    │                      │
       │  Create PO         │                      │
       │───────────────────>│                      │
       │                    │  Validate            │
       │                    │  Check Permissions   │
       │                    │                      │
       │                    │  Insert PO           │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Create Audit Log    │
       │                    │─────────────────────>│
       │                    │                      │
       │  Approve PO        │                      │
       │───────────────────>│                      │
       │                    │  Check Role          │
       │                    │  Update Status       │
       │                    │─────────────────────>│
       │                    │                      │
       │  Receive Goods     │                      │
       │───────────────────>│                      │
       │                    │  Validate Qty        │
       │                    │                      │
       │                    │  BEGIN TRANSACTION   │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Insert Movement     │
       │                    │  (Type: IN)          │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Update Stock Level  │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Update PO Status    │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Create Audit Log    │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  COMMIT              │
       │                    │─────────────────────>│
       │                    │                      │
       │                    │  Invalidate Cache    │
       │                    │─────────────────────>│ Redis
       │                    │                      │
       │                    │  Check Low Stock     │
       │                    │  Trigger Alert?      │
       │<───────────────────│                      │
       │  Success Response  │                      │
```

---

## 6. SECURITY ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                            │
└─────────────────────────────────────────────────────────────────┘

  Layer 1: Network
  ├── HTTPS/TLS 1.3
  ├── CORS Configuration
  ├── Rate Limiting (Redis)
  └── DDoS Protection (Nginx)

  Layer 2: Authentication
  ├── JWT Access Token (15 min)
  ├── Refresh Token (7 days, rotated)
  ├── Password Hashing (bcrypt, 12 rounds)
  └── Session Management (Redis)

  Layer 3: Authorization
  ├── RBAC (Role-Based Access Control)
  ├── Resource-level Permissions
  ├── Warehouse-level Access
  └── Action-level Guards

  Layer 4: Data
  ├── Input Validation (class-validator)
  ├── Output Sanitization
  ├── Parameterized Queries (TypeORM)
  └── Encryption at Rest (Oracle TDE)

  Layer 5: Audit
  ├── Action Logging
  ├── Access Logging
  └── Change Tracking
```
