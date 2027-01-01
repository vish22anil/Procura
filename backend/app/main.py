from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from app.core.config import settings
from app.api.routes.api import api_router
from app.db.session import engine
from app.db.upgrade import add_missing_columns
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
            add_missing_columns(engine)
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
app.add_middleware(
    CORSMiddleware,
    allow_origins=[*settings.CORS_ORIGINS, settings.WEBSITE_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)


frontend_dir = Path(settings.FRONTEND_DIR).resolve() if settings.FRONTEND_DIR else None

if frontend_dir and (frontend_dir / "index.html").is_file():

    @app.get("/{path:path}", include_in_schema=False)
    async def frontend(path: str):
        """Serves the built web app. Unknown paths get index.html so page reloads work."""
        if path == "api" or path.startswith("api/"):
            raise HTTPException(404, "Not found.")
        target = (frontend_dir / path).resolve()
        if target.is_relative_to(frontend_dir) and target.is_file():
            return FileResponse(target)
        return FileResponse(frontend_dir / "index.html")

else:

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
