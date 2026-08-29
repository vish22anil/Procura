from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings

# Engine configuration (Standard sync engine for foundational migrations / DB queries)
# Uses synchronous connection string translation if asyncpg is provided in DATABASE_URL
sync_database_url = settings.DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")
if sync_database_url.startswith("postgresql://") or sync_database_url.startswith("sqlite"):
    engine = create_engine(
        sync_database_url,
        pool_pre_ping=True,
        echo=settings.DEBUG,
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
else:
    engine = None
    SessionLocal = None


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that yields a SQLAlchemy database session.
    Provides clean lifecycle management (close on request completion).
    """
    if SessionLocal is None:
        yield None  # Database not configured yet in foundation phase
        return

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
