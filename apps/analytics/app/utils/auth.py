from fastapi import HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError
import structlog

from app.config import settings
from app.models.schemas import UserInfo

logger = structlog.get_logger()
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security)
) -> UserInfo:
    """Validate JWT token and return user info."""
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM]
        )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        return UserInfo(
            id=user_id,
            username=payload.get("username", ""),
            email=payload.get("email", ""),
            role=payload.get("role", ""),
            warehouse_id=payload.get("warehouseId")
        )

    except JWTError as e:
        logger.warning("JWT validation failed", error=str(e))
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def check_permission(user: UserInfo, required_permission: str) -> bool:
    """Check if user has required permission."""
    # In a real implementation, this would check against the user's role permissions
    # For now, we'll allow all authenticated users
    return True


def require_permission(permission: str):
    """Decorator to require specific permission."""
    async def permission_checker(user: UserInfo = Security(get_current_user)):
        if not check_permission(user, permission):
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return permission_checker
