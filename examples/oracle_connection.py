"""
Oracle Database Connection Example
==================================

This example demonstrates how to safely connect to Oracle Database
using environment variables for credentials.

Requirements:
    pip install oracledb python-dotenv

Usage:
    1. Create a .env file with your credentials (DO NOT commit to git!)
    2. Run this script to test the connection
"""

import os
import oracledb
from dotenv import load_dotenv


def get_connection():
    """
    Create a connection to Oracle Database using environment variables.

    Environment variables required:
        DB_USER: Oracle username
        DB_PASSWORD: Oracle password
        DB_HOST: Database host
        DB_PORT: Database port (default: 1521)
        DB_SERVICE: Service name

    Returns:
        oracledb.Connection: Active database connection
    """
    # Load environment variables from .env file
    load_dotenv()

    user = os.getenv("DB_USER")
    password = os.getenv("DB_PASSWORD")
    host = os.getenv("DB_HOST")
    port = os.getenv("DB_PORT", "1521")
    service = os.getenv("DB_SERVICE")

    # Validate required variables
    if not all([user, password, host, service]):
        raise ValueError(
            "Missing required environment variables. "
            "Please ensure DB_USER, DB_PASSWORD, DB_HOST, and DB_SERVICE are set."
        )

    # Build connection string
    dsn = f"{host}:{port}/{service}"

    # Create connection
    connection = oracledb.connect(user=user, password=password, dsn=dsn)

    return connection


def test_connection():
    """Test the database connection and print basic info."""
    try:
        print("Connecting to Oracle Database...")
        connection = get_connection()

        print("Successfully connected to Oracle Database!")
        print(f"Database version: {connection.version}")

        # Test query
        cursor = connection.cursor()
        cursor.execute("SELECT SYSDATE FROM DUAL")
        result = cursor.fetchone()
        print(f"Current database time: {result[0]}")

        # Clean up
        cursor.close()
        connection.close()
        print("Connection closed.")

    except oracledb.Error as e:
        print(f"Oracle Database error: {e}")
        raise
    except Exception as e:
        print(f"Error: {e}")
        raise


def create_connection_pool(min_connections=2, max_connections=10):
    """
    Create a connection pool for better performance.

    Args:
        min_connections: Minimum pool size
        max_connections: Maximum pool size

    Returns:
        oracledb.ConnectionPool: Connection pool
    """
    load_dotenv()

    user = os.getenv("DB_USER")
    password = os.getenv("DB_PASSWORD")
    host = os.getenv("DB_HOST")
    port = os.getenv("DB_PORT", "1521")
    service = os.getenv("DB_SERVICE")

    dsn = f"{host}:{port}/{service}"

    pool = oracledb.create_pool(
        user=user,
        password=password,
        dsn=dsn,
        min=min_connections,
        max=max_connections,
        increment=1
    )

    return pool


if __name__ == "__main__":
    test_connection()
