#!/bin/bash
set -e

# Configuration
BACKUP_DIR="${BACKUP_DIR:-/var/backups/stock-management}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-1521}"
DB_SERVICE="${DB_SERVICE:-FREEPDB1}"
DB_USER="${DB_USER:-stock_user}"
DB_PASSWORD="${DB_PASSWORD:-stock_password}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Generate timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/stock_backup_${TIMESTAMP}.dmp"
LOG_FILE="${BACKUP_DIR}/stock_backup_${TIMESTAMP}.log"

echo "==================================="
echo "Database Backup"
echo "==================================="
echo "Timestamp: $TIMESTAMP"
echo "Backup file: $BACKUP_FILE"

# Tables to export
TABLES="users,roles,permissions,role_permissions,warehouses,categories,items,suppliers,customers,purchase_orders,purchase_order_items,sales_orders,sales_order_items,stock_levels,stock_batches,stock_movements,transfers,transfer_items,adjustments,adjustment_items,notifications,settings"

# Create Data Pump directory object (if not exists)
docker exec -i stock-oracle sqlplus -S sys/OraclePassword123@//localhost:1521/FREEPDB1 as sysdba << EOF
CREATE OR REPLACE DIRECTORY backup_dir AS '/opt/oracle/backup';
GRANT READ, WRITE ON DIRECTORY backup_dir TO ${DB_USER};
EXIT;
EOF

# Run Data Pump export
echo "Starting export..."
docker exec stock-oracle expdp ${DB_USER}/${DB_PASSWORD}@//localhost:${DB_PORT}/${DB_SERVICE} \
    directory=backup_dir \
    dumpfile=backup_${TIMESTAMP}.dmp \
    logfile=backup_${TIMESTAMP}.log \
    schemas=${DB_USER} \
    compression=all

# Copy backup from container
docker cp stock-oracle:/opt/oracle/backup/backup_${TIMESTAMP}.dmp "$BACKUP_FILE"
docker cp stock-oracle:/opt/oracle/backup/backup_${TIMESTAMP}.log "$LOG_FILE"

# Compress backup
echo "Compressing backup..."
gzip "$BACKUP_FILE"
BACKUP_FILE="${BACKUP_FILE}.gz"

# Calculate backup size
BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "Backup size: $BACKUP_SIZE"

# Clean up old backups
echo "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "stock_backup_*.dmp.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "stock_backup_*.log" -mtime +$RETENTION_DAYS -delete

# Cleanup container temp files
docker exec stock-oracle rm -f /opt/oracle/backup/backup_${TIMESTAMP}.dmp
docker exec stock-oracle rm -f /opt/oracle/backup/backup_${TIMESTAMP}.log

echo ""
echo "==================================="
echo "Backup completed successfully!"
echo "==================================="
echo "File: $BACKUP_FILE"
echo "Size: $BACKUP_SIZE"
echo "Log: $LOG_FILE"
