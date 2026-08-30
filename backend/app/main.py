from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes.api import api_router
from app.db.session import engine
from app.models.base import Base
import app.models  # Ensure all domain models are registered with Base.metadata


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup and shutdown lifespan context.
    Creates storage directory and auto-initializes relational tables if configured.
    """
    # 1. Ensure storage directory exists
    storage_path = Path("storage/proposals")
    storage_path.mkdir(parents=True, exist_ok=True)

    # 2. Initialize database tables if engine is active
    if engine is not None:
        try:
            Base.metadata.create_all(bind=engine)
        except Exception as e:
            print(f"[Procura DB] Notice during table initialization: {e}")

    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Enterprise Procurement Intelligence & Vendor Proposal Decision Platform",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS (Cross-Origin Resource Sharing) Middleware
if settings.CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Include API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/", include_in_schema=False)
async def root():
    """
    Root endpoint redirecting or pointing to API documentation.
    """
    return {
        "message": "Welcome to Procura API",
        "docs": "/docs",
        "health": f"{settings.API_V1_STR}/health",
    }
