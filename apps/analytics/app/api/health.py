from fastapi import APIRouter, Depends
from datetime import datetime
import structlog

from app.utils.database import get_db_connection

router = APIRouter()
logger = structlog.get_logger()


@router.get("/health")
async def health_check():
    """Basic health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "analytics"
    }


@router.get("/health/ready")
async def readiness_check():
    """Readiness check - verifies all dependencies are available."""
    checks = {
        "database": False,
        "timestamp": datetime.utcnow().isoformat()
    }

    try:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()
            await cursor.execute("SELECT 1 FROM DUAL")
            checks["database"] = True
    except Exception as e:
        logger.error("Database health check failed", error=str(e))

    all_healthy = all([checks["database"]])

    return {
        "status": "ready" if all_healthy else "not_ready",
        "checks": checks
    }


@router.get("/health/live")
async def liveness_check():
    """Liveness check - basic check that service is running."""
    return {"status": "alive"}
