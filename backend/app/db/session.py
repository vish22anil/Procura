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
        eng = create_engine(
            sync_database_url,
            connect_args={"check_same_thread": False},
            echo=False,
        )
        @event.listens_for(eng, "connect")
        def set_sqlite_pragma(dbapi_connection, connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()
        return eng
    elif sync_database_url.startswith("postgresql://") or sync_database_url.startswith("postgres://"):
        try:
            return create_engine(
                sync_database_url,
                pool_pre_ping=True,
                echo=False,
            )
        except (ModuleNotFoundError, Exception) as err:
            # Fallback to local SQLite database when PostgreSQL driver or server is not installed locally
            fallback_url = "sqlite:///./procura.db"
            print(f"[Procura DB] Notice: PostgreSQL driver not installed ({err}). Falling back to local SQLite at '{fallback_url}'.")
            fallback_eng = create_engine(
                fallback_url,
                connect_args={"check_same_thread": False},
                echo=False,
            )
            @event.listens_for(fallback_eng, "connect")
            def set_sqlite_pragma_fallback(dbapi_connection, connection_record):
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.close()
            return fallback_eng
    else:
        fallback_url = "sqlite:///./procura.db"
        return create_engine(
            fallback_url,
            connect_args={"check_same_thread": False},
            echo=False,
        )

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
