from contextlib import asynccontextmanager
from sqlalchemy import create_engine, event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase, Session
from sqlalchemy.pool import NullPool

from app.config import get_settings
from app.logging import get_logger

settings = get_settings()
logger = get_logger("app.database")

# SQLAlchemy engine with connection pooling tuned for MySQL
engine_kwargs = {
    "pool_pre_ping": True,
    "pool_recycle": 3600,
    "echo": settings.is_development,
    "future": True,
}
if settings.is_development:
    engine_kwargs["poolclass"] = NullPool
else:
    engine_kwargs["pool_size"] = 10
    engine_kwargs["max_overflow"] = 20

engine = create_engine(settings.database_url, **engine_kwargs)

# Ensure MySQL uses utf8mb4 and proper timezone
@event.listens_for(Engine, "connect")
def set_mysql_session(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("SET NAMES utf8mb4")
    cursor.execute("SET time_zone = '+00:00'")
    cursor.close()


SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=Session,
)


class Base(DeclarativeBase):
    pass


def get_db() -> Session:
    """FastAPI dependency for DB session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@asynccontextmanager
async def lifespan_db():
    """Application lifespan: verify DB connection on startup."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("database.connection_verified")
    except Exception as e:
        logger.exception("database.connection_failed")
        raise
    yield
    engine.dispose()
    logger.info("database.connection_pool_disposed")