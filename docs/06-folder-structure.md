# Stock Management System - Monorepo Structure

```
stock-management-system/
│
├── .github/                          # GitHub configuration
│   ├── workflows/
│   │   ├── ci.yml                    # CI pipeline (lint, test, build)
│   │   ├── cd-staging.yml            # Deploy to staging
│   │   └── cd-production.yml         # Deploy to production
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
│
├── apps/                             # Application packages
│   │
│   ├── api/                          # Node.js Backend (NestJS)
│   │   ├── src/
│   │   │   ├── main.ts               # Application entry point
│   │   │   ├── app.module.ts         # Root module
│   │   │   │
│   │   │   ├── config/               # Configuration
│   │   │   │   ├── app.config.ts     # App configuration
│   │   │   │   ├── database.config.ts# Oracle DB config
│   │   │   │   ├── jwt.config.ts     # JWT settings
│   │   │   │   └── redis.config.ts   # Redis config
│   │   │   │
│   │   │   ├── common/               # Shared utilities
│   │   │   │   ├── decorators/       # Custom decorators
│   │   │   │   ├── filters/          # Exception filters
│   │   │   │   ├── guards/           # Auth/permission guards
│   │   │   │   ├── interceptors/     # Logging, transform
│   │   │   │   ├── pipes/            # Validation pipes
│   │   │   │   └── utils/            # Helper functions
│   │   │   │
│   │   │   ├── modules/              # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── strategies/   # Passport strategies
│   │   │   │   │   └── dto/          # Data transfer objects
│   │   │   │   │
│   │   │   │   ├── users/
│   │   │   │   │   ├── users.module.ts
│   │   │   │   │   ├── users.controller.ts
│   │   │   │   │   ├── users.service.ts
│   │   │   │   │   ├── entities/     # TypeORM entities
│   │   │   │   │   └── dto/
│   │   │   │   │
│   │   │   │   ├── items/
│   │   │   │   │   ├── items.module.ts
│   │   │   │   │   ├── items.controller.ts
│   │   │   │   │   ├── items.service.ts
│   │   │   │   │   ├── entities/
│   │   │   │   │   └── dto/
│   │   │   │   │
│   │   │   │   ├── warehouses/
│   │   │   │   ├── suppliers/
│   │   │   │   ├── customers/
│   │   │   │   ├── purchase-orders/
│   │   │   │   ├── sales-orders/
│   │   │   │   ├── inventory/        # Stock movements
│   │   │   │   ├── transfers/
│   │   │   │   ├── adjustments/
│   │   │   │   ├── reports/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── notifications/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   └── database/             # Database utilities
│   │   │       ├── migrations/       # TypeORM migrations
│   │   │       ├── seeds/            # Seed data
│   │   │       └── database.module.ts
│   │   │
│   │   ├── test/                     # Test files
│   │   │   ├── unit/
│   │   │   ├── integration/
│   │   │   └── e2e/
│   │   │
│   │   ├── .env.example              # Environment template
│   │   ├── nest-cli.json             # NestJS CLI config
│   │   ├── tsconfig.json             # TypeScript config
│   │   ├── tsconfig.build.json
│   │   └── package.json
│   │
│   ├── web/                          # React Frontend
│   │   ├── src/
│   │   │   ├── main.tsx              # Entry point
│   │   │   ├── App.tsx               # Root component
│   │   │   ├── vite-env.d.ts
│   │   │   │
│   │   │   ├── api/                  # API client
│   │   │   │   ├── client.ts         # Axios instance
│   │   │   │   ├── auth.api.ts
│   │   │   │   ├── items.api.ts
│   │   │   │   └── ...
│   │   │   │
│   │   │   ├── components/           # Reusable components
│   │   │   │   ├── common/           # Generic components
│   │   │   │   │   ├── Button/
│   │   │   │   │   ├── Table/
│   │   │   │   │   ├── Modal/
│   │   │   │   │   └── ...
│   │   │   │   ├── forms/            # Form components
│   │   │   │   ├── charts/           # Chart components
│   │   │   │   └── layout/           # Layout components
│   │   │   │       ├── Header.tsx
│   │   │   │       ├── Sidebar.tsx
│   │   │   │       ├── Footer.tsx
│   │   │   │       └── MainLayout.tsx
│   │   │   │
│   │   │   ├── features/             # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   │   ├── LoginPage.tsx
│   │   │   │   │   ├── ForgotPasswordPage.tsx
│   │   │   │   │   └── hooks/
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── DashboardPage.tsx
│   │   │   │   │   └── widgets/
│   │   │   │   ├── items/
│   │   │   │   │   ├── ItemListPage.tsx
│   │   │   │   │   ├── ItemDetailPage.tsx
│   │   │   │   │   ├── ItemForm.tsx
│   │   │   │   │   └── hooks/
│   │   │   │   ├── warehouses/
│   │   │   │   ├── suppliers/
│   │   │   │   ├── customers/
│   │   │   │   ├── purchase-orders/
│   │   │   │   ├── sales-orders/
│   │   │   │   ├── inventory/
│   │   │   │   ├── transfers/
│   │   │   │   ├── reports/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── hooks/                # Global hooks
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── usePermissions.ts
│   │   │   │   └── useNotifications.ts
│   │   │   │
│   │   │   ├── store/                # State management
│   │   │   │   ├── authStore.ts      # Zustand store
│   │   │   │   └── uiStore.ts
│   │   │   │
│   │   │   ├── routes/               # Routing
│   │   │   │   ├── index.tsx
│   │   │   │   ├── ProtectedRoute.tsx
│   │   │   │   └── routes.ts
│   │   │   │
│   │   │   ├── utils/                # Utilities
│   │   │   │   ├── formatters.ts
│   │   │   │   ├── validators.ts
│   │   │   │   └── constants.ts
│   │   │   │
│   │   │   ├── types/                # TypeScript types
│   │   │   │   ├── api.types.ts
│   │   │   │   └── ...
│   │   │   │
│   │   │   └── styles/               # Global styles
│   │   │       ├── theme.ts          # MUI theme
│   │   │       └── global.css
│   │   │
│   │   ├── public/                   # Static assets
│   │   │   ├── favicon.ico
│   │   │   └── logo.svg
│   │   │
│   │   ├── .env.example
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── analytics/                    # Python Analytics Service
│       ├── app/
│       │   ├── main.py               # FastAPI entry point
│       │   ├── config.py             # Configuration
│       │   │
│       │   ├── api/                  # API routes
│       │   │   ├── reports.py
│       │   │   ├── analytics.py
│       │   │   └── health.py
│       │   │
│       │   ├── services/             # Business logic
│       │   │   ├── stock_valuation.py
│       │   │   ├── report_generator.py
│       │   │   └── forecasting.py
│       │   │
│       │   ├── models/               # Pydantic models
│       │   │   └── schemas.py
│       │   │
│       │   └── utils/                # Utilities
│       │       ├── database.py       # Oracle connection
│       │       └── excel_generator.py
│       │
│       ├── tests/
│       ├── requirements.txt
│       ├── Dockerfile
│       └── .env.example
│
├── packages/                         # Shared packages
│   │
│   └── shared/                       # Shared types & utils
│       ├── src/
│       │   ├── types/                # Shared TypeScript types
│       │   │   ├── user.types.ts
│       │   │   ├── item.types.ts
│       │   │   ├── order.types.ts
│       │   │   └── index.ts
│       │   │
│       │   ├── constants/            # Shared constants
│       │   │   ├── roles.ts
│       │   │   ├── statuses.ts
│       │   │   └── index.ts
│       │   │
│       │   └── utils/                # Shared utilities
│       │       ├── validation.ts
│       │       └── formatters.ts
│       │
│       ├── tsconfig.json
│       └── package.json
│
├── infra/                            # Infrastructure
│   │
│   ├── docker/                       # Docker configuration
│   │   ├── api.Dockerfile
│   │   ├── web.Dockerfile
│   │   ├── analytics.Dockerfile
│   │   └── nginx.conf
│   │
│   ├── docker-compose.yml            # Local development
│   ├── docker-compose.prod.yml       # Production
│   │
│   ├── scripts/                      # Utility scripts
│   │   ├── setup.sh                  # Initial setup
│   │   ├── seed-db.sh                # Seed database
│   │   ├── backup-db.sh              # Backup script
│   │   └── deploy.sh                 # Deployment script
│   │
│   └── k8s/                          # Kubernetes (optional)
│       ├── api-deployment.yml
│       ├── web-deployment.yml
│       └── ingress.yml
│
├── docs/                             # Documentation
│   ├── 01-requirements.md
│   ├── 02-architecture.md
│   ├── 03-database-design.md
│   ├── 04-api-spec.md
│   ├── 05-security.md
│   ├── 06-folder-structure.md
│   ├── 07-backend-setup.md
│   ├── 08-frontend-setup.md
│   ├── 09-dashboard-design.md
│   ├── 10-inventory-logic.md
│   ├── 11-reports.md
│   ├── 12-integrations.md
│   ├── 13-devops.md
│   ├── 14-testing.md
│   ├── 15-roadmap.md
│   └── 16-tickets.md
│
├── .gitignore
├── .prettierrc
├── .eslintrc.js
├── README.md
├── package.json                      # Root package.json (workspaces)
├── pnpm-workspace.yaml               # PNPM workspaces config
└── turbo.json                        # Turborepo config (optional)
```

## Folder Purposes

### `/apps/api`
Node.js backend using NestJS framework. Handles all business logic, authentication, and database operations.

### `/apps/web`
React frontend application built with Vite. Contains all UI components, pages, and client-side logic.

### `/apps/analytics`
Python service for heavy computations, report generation, and data analysis. Runs independently.

### `/packages/shared`
Shared TypeScript types, constants, and utilities used by both API and web applications.

### `/infra`
All infrastructure-related files: Docker configurations, deployment scripts, and CI/CD pipelines.

### `/docs`
Project documentation including requirements, architecture, API specs, and development guides.
