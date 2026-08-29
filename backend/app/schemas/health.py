from datetime import datetime, timezone
from pydantic import BaseModel, Field


class HealthCheckResponse(BaseModel):
    status: str = Field(default="healthy", description="Current service health status")
    service: str = Field(default="procura-api", description="Service identifier")
    environment: str = Field(..., description="Operational environment")
    version: str = Field(..., description="Application version")
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        description="UTC timestamp of the health check",
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "status": "healthy",
                "service": "procura-api",
                "environment": "development",
                "version": "0.1.0",
                "timestamp": "2026-08-29T10:00:00Z",
            }
        }
    }
