# Stock Management System

A comprehensive multi-location stock management system supporting multiple shops and warehouses with full inventory tracking, order management, and reporting capabilities.

## Project Overview

This system provides enterprise-grade inventory management with:

- **Multi-warehouse support** - Manage stock across multiple locations
- **Role-based access control** - Admin, Manager, Staff, and Auditor roles
- **Purchase order management** - Full PO workflow with approvals
- **Sales order management** - SO workflow with stock reservation
- **Inventory tracking** - Real-time stock levels with batch/lot support
- **Transfer management** - Inter-warehouse transfers
- **Reporting** - Comprehensive reports with CSV/Excel/PDF export
- **Dashboard** - KPIs, charts, and alerts

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend API | Node.js + NestJS + TypeScript |
| Frontend | React + Vite + TypeScript + Material UI |
| Analytics | Python + FastAPI |
| Database | Oracle 23ai |
| Cache | Redis |
| Auth | JWT (RS256) |

## Documentation

All project documentation is located in the `/docs` directory:

| Document | Description |
|----------|-------------|
| [01-requirements.md](docs/01-requirements.md) | Full system requirements and specifications |
| [02-architecture.md](docs/02-architecture.md) | Architecture decisions and tech stack |
| [03-database-design.md](docs/03-database-design.md) | Oracle database schema and ERD |
| [04-api-spec.md](docs/04-api-spec.md) | REST API specification (OpenAPI-style) |
| [05-security.md](docs/05-security.md) | Security design and checklist |
| [06-folder-structure.md](docs/06-folder-structure.md) | Monorepo folder structure |
| [07-backend-setup.md](docs/07-backend-setup.md) | Backend setup steps |
| [08-frontend-setup.md](docs/08-frontend-setup.md) | Frontend setup steps |
| [09-dashboard-design.md](docs/09-dashboard-design.md) | Dashboard widgets and API mapping |
| [10-inventory-logic.md](docs/10-inventory-logic.md) | Inventory movement logic and rules |
| [11-reports.md](docs/11-reports.md) | Report specifications |
| [12-integrations.md](docs/12-integrations.md) | External API integrations |
| [13-devops.md](docs/13-devops.md) | Docker, CI/CD, and monitoring |
| [14-testing.md](docs/14-testing.md) | Testing strategy and test matrix |
| [15-roadmap.md](docs/15-roadmap.md) | Build roadmap (8 milestones) |
| [16-tickets.md](docs/16-tickets.md) | Jira-style work packages |

## Getting Started

### Prerequisites

- Node.js 20 LTS
- Python 3.11+
- Docker & Docker Compose
- Oracle Instant Client
- pnpm package manager

### Environment Setup

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Oracle database credentials:
   ```env
   DB_HOST=db.freesql.com
   DB_PORT=1521
   DB_SERVICE_NAME=23ai_34ui2
   DB_USER=your_username
   DB_PASSWORD=your_password
   ```

3. Generate JWT secrets:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

### Development

```bash
# Install dependencies
pnpm install

# Start all services
docker-compose up -d

# Run API in development mode
pnpm --filter api dev

# Run frontend in development mode
pnpm --filter web dev
```

### Project Structure

```
stock-management-system/
├── apps/
│   ├── api/          # Node.js Backend (NestJS)
│   ├── web/          # React Frontend (Vite)
│   └── analytics/    # Python Analytics (FastAPI)
├── packages/
│   └── shared/       # Shared types and utilities
├── infra/
│   ├── docker/       # Docker configurations
│   └── scripts/      # Utility scripts
├── docs/             # Documentation
├── .env.example      # Environment template
└── README.md         # This file
```

## Development Roadmap

| Milestone | Description | Status |
|-----------|-------------|--------|
| M1 | Auth & Users | Planned |
| M2 | Items & Warehouses | Planned |
| M3 | Inventory Movements | Planned |
| M4 | Purchase Orders | Planned |
| M5 | Sales Orders | Planned |
| M6 | Dashboard & Alerts | Planned |
| M7 | Reports | Planned |
| M8 | Advanced & Hardening | Planned |

See [15-roadmap.md](docs/15-roadmap.md) for detailed milestone breakdown.

## Security

- JWT authentication with refresh token rotation
- Role-based access control (RBAC)
- Password policy enforcement
- Rate limiting
- Input validation
- SQL injection prevention
- XSS protection

See [05-security.md](docs/05-security.md) for complete security design.

## License

Proprietary - All rights reserved.
