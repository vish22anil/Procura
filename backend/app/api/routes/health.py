from fastapi import APIRouter, status
from app.core.config import settings
from app.schemas.health import HealthCheckResponse

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthCheckResponse,
    status_code=status.HTTP_200_OK,
    summary="Health Check",
    description="Returns the operational status, environment, and version of the Procura API.",
)
async def health_check() -> HealthCheckResponse:
    """
    Health check endpoint for container probes, uptime monitoring,
    and frontend connection verification.
    """
    return HealthCheckResponse(
        status="healthy",
        service="procura-api",
        environment=settings.ENVIRONMENT,
        version=settings.VERSION,
    )
