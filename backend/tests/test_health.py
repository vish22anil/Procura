from fastapi.testclient import TestClient
from datetime import datetime


def test_health_endpoint_status_and_schema(client: TestClient):
    """
    Test that GET /api/v1/health returns 200 OK and conforms to HealthCheckResponse schema.
    """
    response = client.get("/api/v1/health")
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "procura-api"
    assert "environment" in data
    assert "version" in data
    assert "timestamp" in data

    # Verify timestamp is valid ISO format
    parsed_timestamp = datetime.fromisoformat(data["timestamp"].replace("Z", "+00:00"))
    assert isinstance(parsed_timestamp, datetime)


def test_root_endpoint(client: TestClient):
    """
    Test that GET / returns welcome JSON pointing to documentation and health.
    """
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "docs" in data
    assert "health" in data
