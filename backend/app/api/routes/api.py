from fastapi import APIRouter
from app.api.routes import health

api_router = APIRouter()

# Mount health endpoint under /api/v1/health
api_router.include_router(health.router, tags=["Health"])

# Future domain routers will be mounted here:
# api_router.include_router(procurement.router, prefix="/procurements", tags=["Procurements"])
# api_router.include_router(vendors.router, prefix="/vendors", tags=["Vendors"])
# api_router.include_router(proposals.router, prefix="/proposals", tags=["Proposals"])
