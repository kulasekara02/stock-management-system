#!/bin/bash
set -e

echo "Seeding database with initial data..."

# Default database connection
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-1521}
DB_SERVICE=${DB_SERVICE:-FREEPDB1}
DB_USER=${DB_USER:-stock_user}
DB_PASSWORD=${DB_PASSWORD:-stock_password}

# Create SQL file for seeding
cat > /tmp/seed.sql << 'EOSQL'
-- Seed Roles
INSERT INTO roles (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'ADMIN', 'System Administrator with full access', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'ADMIN');

INSERT INTO roles (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'MANAGER', 'Warehouse Manager with approval rights', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'MANAGER');

INSERT INTO roles (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'STAFF', 'Warehouse Staff with basic operations', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'STAFF');

INSERT INTO roles (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'VIEWER', 'Read-only access', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'VIEWER');

-- Seed Admin User (password: Admin123!)
-- Password hash for 'Admin123!' using bcrypt
INSERT INTO users (id, username, email, password_hash, first_name, last_name, role_id, is_active, created_at, updated_at)
SELECT
    SYS_GUID(),
    'admin',
    'admin@example.com',
    '$2b$10$rQZ8K.RqF.8xqpBQ3qVqt.Xt7qQaOF8qE.QWF8E6T8k3qQaOF8qE.',
    'System',
    'Administrator',
    (SELECT id FROM roles WHERE name = 'ADMIN'),
    1,
    SYSDATE,
    SYSDATE
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin');

-- Seed Default Warehouse
INSERT INTO warehouses (id, code, name, address, city, country, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'WH-MAIN', 'Main Warehouse', '123 Industrial Ave', 'Metro City', 'USA', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM warehouses WHERE code = 'WH-MAIN');

INSERT INTO warehouses (id, code, name, address, city, country, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'WH-DIST', 'Distribution Center', '456 Logistics Blvd', 'Port City', 'USA', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM warehouses WHERE code = 'WH-DIST');

-- Seed Categories
INSERT INTO categories (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'Electronics', 'Electronic devices and components', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Electronics');

INSERT INTO categories (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'Office Supplies', 'Office and stationery items', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Office Supplies');

INSERT INTO categories (id, name, description, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'Raw Materials', 'Manufacturing raw materials', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Raw Materials');

-- Seed Sample Items
INSERT INTO items (id, sku, name, description, category_id, unit_of_measure, unit_price, cost_price, min_stock_level, reorder_point, reorder_quantity, is_batch_tracked, has_expiry_date, is_active, created_at, updated_at)
SELECT
    SYS_GUID(),
    'SKU-001',
    'Laptop Computer',
    'Business laptop with 16GB RAM',
    (SELECT id FROM categories WHERE name = 'Electronics'),
    'PCS',
    999.99,
    750.00,
    10,
    5,
    20,
    1,
    0,
    1,
    SYSDATE,
    SYSDATE
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM items WHERE sku = 'SKU-001');

INSERT INTO items (id, sku, name, description, category_id, unit_of_measure, unit_price, cost_price, min_stock_level, reorder_point, reorder_quantity, is_batch_tracked, has_expiry_date, is_active, created_at, updated_at)
SELECT
    SYS_GUID(),
    'SKU-002',
    'Wireless Mouse',
    'Ergonomic wireless mouse',
    (SELECT id FROM categories WHERE name = 'Electronics'),
    'PCS',
    29.99,
    15.00,
    50,
    25,
    100,
    0,
    0,
    1,
    SYSDATE,
    SYSDATE
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM items WHERE sku = 'SKU-002');

INSERT INTO items (id, sku, name, description, category_id, unit_of_measure, unit_price, cost_price, min_stock_level, reorder_point, reorder_quantity, is_batch_tracked, has_expiry_date, is_active, created_at, updated_at)
SELECT
    SYS_GUID(),
    'SKU-003',
    'A4 Paper Ream',
    '500 sheets white paper',
    (SELECT id FROM categories WHERE name = 'Office Supplies'),
    'REAM',
    12.99,
    8.00,
    100,
    50,
    200,
    1,
    0,
    1,
    SYSDATE,
    SYSDATE
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM items WHERE sku = 'SKU-003');

-- Seed Sample Supplier
INSERT INTO suppliers (id, code, name, contact_person, email, phone, address, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'SUP-001', 'Tech Supplies Inc', 'John Smith', 'john@techsupplies.com', '+1-555-0100', '789 Tech Park', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM suppliers WHERE code = 'SUP-001');

-- Seed Sample Customer
INSERT INTO customers (id, code, name, type, contact_person, email, phone, address, is_active, created_at, updated_at)
SELECT SYS_GUID(), 'CUST-001', 'ABC Corporation', 'BUSINESS', 'Jane Doe', 'jane@abccorp.com', '+1-555-0200', '321 Business Ave', 1, SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM customers WHERE code = 'CUST-001');

-- Seed System Settings
INSERT INTO settings (id, key, value, description, created_at, updated_at)
SELECT SYS_GUID(), 'company_name', 'Stock Management Corp', 'Company name for reports', SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'company_name');

INSERT INTO settings (id, key, value, description, created_at, updated_at)
SELECT SYS_GUID(), 'currency', 'USD', 'Default currency', SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'currency');

INSERT INTO settings (id, key, value, description, created_at, updated_at)
SELECT SYS_GUID(), 'valuation_method', 'FIFO', 'Stock valuation method', SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'valuation_method');

INSERT INTO settings (id, key, value, description, created_at, updated_at)
SELECT SYS_GUID(), 'low_stock_alert_days', '7', 'Days of stock for low stock alert', SYSDATE, SYSDATE FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'low_stock_alert_days');

COMMIT;

EXIT;
EOSQL

# Run the seed script
echo "Running seed SQL..."
docker exec -i stock-oracle sqlplus -S ${DB_USER}/${DB_PASSWORD}@//localhost:${DB_PORT}/${DB_SERVICE} < /tmp/seed.sql

# Cleanup
rm -f /tmp/seed.sql

echo "Database seeding complete!"
