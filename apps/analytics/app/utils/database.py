from contextlib import asynccontextmanager
from typing import AsyncGenerator
import oracledb
import structlog

from app.config import settings

logger = structlog.get_logger()

# Connection pool
_pool = None


async def init_db():
    """Initialize database connection pool."""
    global _pool
    try:
        _pool = oracledb.create_pool_async(
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            dsn=f"{settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_SERVICE}",
            min=settings.DB_POOL_MIN,
            max=settings.DB_POOL_MAX,
            increment=1,
            getmode=oracledb.POOL_GETMODE_WAIT
        )
        logger.info("Database pool initialized", min=settings.DB_POOL_MIN, max=settings.DB_POOL_MAX)
    except Exception as e:
        logger.error("Failed to initialize database pool", error=str(e))
        raise


async def close_db():
    """Close database connection pool."""
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
        logger.info("Database pool closed")


@asynccontextmanager
async def get_db_connection() -> AsyncGenerator:
    """Get a database connection from the pool."""
    global _pool
    if not _pool:
        raise RuntimeError("Database pool not initialized")

    conn = await _pool.acquire()
    try:
        yield conn
    finally:
        await _pool.release(conn)


async def execute_query(query: str, params: dict = None):
    """Execute a query and return results."""
    async with get_db_connection() as conn:
        cursor = await conn.cursor()
        await cursor.execute(query, params or {})
        columns = [col[0].lower() for col in cursor.description]
        rows = await cursor.fetchall()
        return [dict(zip(columns, row)) for row in rows]


async def execute_scalar(query: str, params: dict = None):
    """Execute a query and return a single value."""
    async with get_db_connection() as conn:
        cursor = await conn.cursor()
        await cursor.execute(query, params or {})
        row = await cursor.fetchone()
        return row[0] if row else None
