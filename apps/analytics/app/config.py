from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "stock-analytics"
    APP_ENV: str = "development"
    DEBUG: bool = True
    LOG_LEVEL: str = "INFO"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Oracle Database
    DB_HOST: str = "localhost"
    DB_PORT: int = 1521
    DB_SERVICE: str = "ORCL"
    DB_USER: str = "stock_user"
    DB_PASSWORD: str = ""
    DB_POOL_MIN: int = 2
    DB_POOL_MAX: int = 10

    # Redis
    REDIS_URL: str = "redis://localhost:6379/1"

    # JWT
    JWT_SECRET: str = "your-jwt-secret-key"
    JWT_ALGORITHM: str = "HS256"

    # API
    API_BASE_URL: str = "http://localhost:3000/api/v1"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173"]

    # Reports
    REPORT_TEMP_DIR: str = "/tmp/reports"
    MAX_REPORT_ROWS: int = 100000

    @property
    def db_dsn(self) -> str:
        return f"{self.DB_USER}/{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_SERVICE}"

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
