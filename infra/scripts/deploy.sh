#!/bin/bash
set -e

# Configuration
ENVIRONMENT="${1:-staging}"
VERSION="${2:-latest}"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-}"

echo "==================================="
echo "Deployment Script"
echo "==================================="
echo "Environment: $ENVIRONMENT"
echo "Version: $VERSION"
echo ""

# Validate environment
if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
    echo "Error: Invalid environment. Use 'staging' or 'production'"
    exit 1
fi

# Set compose file based on environment
if [[ "$ENVIRONMENT" == "production" ]]; then
    COMPOSE_FILE="docker-compose.prod.yml"
else
    COMPOSE_FILE="docker-compose.yml"
fi

# Export variables for docker-compose
export VERSION
export DOCKER_REGISTRY

# Pre-deployment health check
echo "Running pre-deployment checks..."

# Check if docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Error: Docker is not running"
    exit 1
fi

# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -gt 90 ]; then
    echo "Warning: Disk usage is above 90%"
fi

# Pull latest images
echo ""
echo "Pulling latest images..."
docker-compose -f "$COMPOSE_FILE" pull

# Create backup before deployment (production only)
if [[ "$ENVIRONMENT" == "production" ]]; then
    echo ""
    echo "Creating pre-deployment backup..."
    ./infra/scripts/backup-db.sh || echo "Warning: Backup failed, continuing with deployment"
fi

# Deploy services with zero-downtime
echo ""
echo "Deploying services..."

# Deploy API with rolling update
echo "Deploying API..."
docker-compose -f "$COMPOSE_FILE" up -d --no-deps api

# Wait for API to be healthy
echo "Waiting for API health check..."
sleep 10
MAX_RETRIES=30
RETRY=0
while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -sf http://localhost:3000/health > /dev/null; then
        echo "API is healthy!"
        break
    fi
    echo "Waiting for API... ($RETRY/$MAX_RETRIES)"
    sleep 5
    ((RETRY++))
done

if [ $RETRY -eq $MAX_RETRIES ]; then
    echo "Error: API health check failed"
    exit 1
fi

# Deploy Web
echo "Deploying Web..."
docker-compose -f "$COMPOSE_FILE" up -d --no-deps web

# Deploy Analytics
echo "Deploying Analytics..."
docker-compose -f "$COMPOSE_FILE" up -d --no-deps analytics

# Cleanup old images
echo ""
echo "Cleaning up old images..."
docker image prune -f

# Post-deployment verification
echo ""
echo "Running post-deployment verification..."

# Check all services are running
SERVICES=$(docker-compose -f "$COMPOSE_FILE" ps --services)
for SERVICE in $SERVICES; do
    STATUS=$(docker-compose -f "$COMPOSE_FILE" ps -q $SERVICE)
    if [ -z "$STATUS" ]; then
        echo "Warning: Service $SERVICE is not running"
    else
        echo "Service $SERVICE is running"
    fi
done

echo ""
echo "==================================="
echo "Deployment completed successfully!"
echo "==================================="
echo ""
echo "Services:"
docker-compose -f "$COMPOSE_FILE" ps
