import logging
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from backend.app.core.config import settings
import redis

logger = logging.getLogger("shopsphere.database")

# Setup SQLAlchemy
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Setup Redis Client with graceful fallback for robustness
redis_client = None
try:
    redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)
    redis_client.ping()
    logger.info("Successfully connected to Redis cache backend.")
except Exception as e:
    logger.warning(f"Could not connect to Redis at {settings.REDIS_URL}. Falling back to standard database querying without caching. Error: {e}")
    redis_client = None

class CacheManager:
    @staticmethod
    def get(key: str) -> str | None:
        if not redis_client:
            return None
        try:
            return redis_client.get(key)
        except Exception as e:
            logger.error(f"Redis get error for key {key}: {e}")
            return None

    @staticmethod
    def set(key: str, value: str, expire_seconds: int = 300) -> bool:
        if not redis_client:
            return False
        try:
            return bool(redis_client.set(key, value, ex=expire_seconds))
        except Exception as e:
            logger.error(f"Redis set error for key {key}: {e}")
            return False

    @staticmethod
    def delete(key: str) -> bool:
        if not redis_client:
            return False
        try:
            return bool(redis_client.delete(key))
        except Exception as e:
            logger.error(f"Redis delete error for key {key}: {e}")
            return False
