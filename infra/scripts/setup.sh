#!/bin/bash
set -e

echo "==================================="
echo "Stock Management System Setup"
echo "==================================="

# Check prerequisites
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo "Error: $1 is required but not installed."
        exit 1
    fi
}

echo "Checking prerequisites..."
check_command node
check_command pnpm
check_command docker
check_command docker-compose

echo "All prerequisites met!"

# Create environment files
echo ""
echo "Creating environment files..."

if [ ! -f ".env" ]; then
    cat > .env << EOF
# Development environment
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=1521
DB_SERVICE=FREEPDB1
DB_USER=stock_user
DB_PASSWORD=stock_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=1d

# API
API_PORT=3000
API_URL=http://localhost:3000/api/v1

# Frontend
VITE_API_URL=http://localhost:3000/api/v1
EOF
    echo "Created .env file"
else
    echo ".env file already exists, skipping..."
fi

if [ ! -f "apps/api/.env" ]; then
    cp apps/api/.env.example apps/api/.env 2>/dev/null || true
    echo "Created apps/api/.env"
fi

if [ ! -f "apps/web/.env" ]; then
    cp apps/web/.env.example apps/web/.env 2>/dev/null || true
    echo "Created apps/web/.env"
fi

if [ ! -f "apps/analytics/.env" ]; then
    cp apps/analytics/.env.example apps/analytics/.env 2>/dev/null || true
    echo "Created apps/analytics/.env"
fi

# Install dependencies
echo ""
echo "Installing dependencies..."
pnpm install

# Build shared package
echo ""
echo "Building shared package..."
pnpm --filter @stock-management/shared build

# Start infrastructure services
echo ""
echo "Starting Docker services (Oracle, Redis)..."
docker-compose up -d oracle redis

echo ""
echo "Waiting for Oracle database to be ready..."
echo "This may take a few minutes on first run..."

# Wait for Oracle to be healthy
max_attempts=30
attempt=1
while [ $attempt -le $max_attempts ]; do
    if docker-compose exec -T oracle sqlplus -L sys/OraclePassword123@//localhost:1521/FREEPDB1 as sysdba <<< "SELECT 1 FROM DUAL;" &>/dev/null; then
        echo "Oracle is ready!"
        break
    fi
    echo "Waiting for Oracle... (attempt $attempt/$max_attempts)"
    sleep 10
    ((attempt++))
done

if [ $attempt -gt $max_attempts ]; then
    echo "Warning: Oracle may not be fully ready. Check docker logs."
fi

# Run database migrations
echo ""
echo "Running database migrations..."
cd apps/api && pnpm migration:run && cd ../..

# Seed initial data
echo ""
echo "Seeding initial data..."
./infra/scripts/seed-db.sh

echo ""
echo "==================================="
echo "Setup complete!"
echo "==================================="
echo ""
echo "To start the development servers:"
echo "  pnpm dev"
echo ""
echo "Services will be available at:"
echo "  - Frontend: http://localhost:5173"
echo "  - API: http://localhost:3000"
echo "  - Analytics: http://localhost:8000"
echo ""
echo "Default admin credentials:"
echo "  Email: admin@example.com"
echo "  Password: Admin123!"
echo ""
