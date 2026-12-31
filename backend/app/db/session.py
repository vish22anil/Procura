import os
from typing import Generator
from fastapi import HTTPException, status
from sqlalchemy import create_engine, event
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings

# Engine configuration (Standard sync engine for REST API operations & migrations)
sync_database_url = settings.DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")

def _build_engine():
    if sync_database_url.startswith("sqlite"):
        eng = create_engine(sync_database_url, connect_args={"check_same_thread": False}, echo=False)

        @event.listens_for(eng, "connect")
        def set_sqlite_pragma(dbapi_connection, connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

        return eng

    # Name the driver explicitly. A wrong or missing database must stop the app,
    # not silently switch to a local file that the host will erase.
    url = sync_database_url
    for prefix in ("postgresql://", "postgres://"):
        if url.startswith(prefix):
            url = "postgresql+psycopg2://" + url[len(prefix):]
    return create_engine(url, pool_pre_ping=True, echo=False)


engine = _build_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine) if engine is not None else None


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that yields an active SQLAlchemy database session.
    Provides clean lifecycle and error handling.
    """
    if SessionLocal is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database engine is not configured. Check DATABASE_URL in .env.",
        )

    db = SessionLocal()
    try:
        yield db
    except OperationalError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to connect to Procura database: {str(e)}",
        )
    finally:
        db.close()
