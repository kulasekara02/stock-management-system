-- Stock Management System Database Initialization Script
-- This script runs on Oracle container startup

-- Create application user
CREATE USER stock_user IDENTIFIED BY stock_password
DEFAULT TABLESPACE users
TEMPORARY TABLESPACE temp
QUOTA UNLIMITED ON users;

-- Grant necessary privileges
GRANT CREATE SESSION TO stock_user;
GRANT CREATE TABLE TO stock_user;
GRANT CREATE SEQUENCE TO stock_user;
GRANT CREATE VIEW TO stock_user;
GRANT CREATE PROCEDURE TO stock_user;
GRANT CREATE TRIGGER TO stock_user;
GRANT CREATE TYPE TO stock_user;

-- Grant additional privileges for TypeORM
GRANT SELECT ON sys.v_$session TO stock_user;
GRANT SELECT ON sys.v_$database TO stock_user;

-- Create directory for backups
CREATE OR REPLACE DIRECTORY backup_dir AS '/opt/oracle/backup';
GRANT READ, WRITE ON DIRECTORY backup_dir TO stock_user;

-- Output completion message
SELECT 'Database initialization complete!' AS status FROM DUAL;
