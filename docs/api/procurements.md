# Procurement Projects API

## Overview
The Procurement Projects API manages the creation, modification, retrieval, and status tracking of sourcing events within Procura. Every project serves as the parent entity for requirements, vendor proposals, evaluation matrices, and audit timelines.

---

### 1. List Procurement Projects

- **Endpoint**: `GET /api/v1/procurements`
- **Description**: Retrieve all procurement projects with optional filtering by status and pagination.
- **Query Parameters**:
  - `status` (*string*, optional): Filter by project status (`Draft`, `Active`, `Closed`).
  - `skip` (*integer*, default `0`): Number of records to skip.
  - `limit` (*integer*, default `100`, max `200`): Number of records to return.

#### Response (`HTTP 200 OK`)
```json
[
  {
    "id": "e4b2d56a-1122-48a0-9c2e-4b2075f14e91",
    "name": "Cloud Infrastructure Refresh 2026",
    "description": "Multi-region hybrid cloud procurement initiative",
    "category": "Cloud & Hosting",
    "budget": "500000.00",
    "currency": "USD",
    "deadline": "2026-12-31",
    "evaluation_objective": "Optimize for 99.99% uptime and ISO 27001 compliance",
    "status": "Draft",
    "requirements_count": 5,
    "vendors_count": 3,
    "proposals_count": 2,
    "created_at": "2026-08-29T10:00:00Z",
    "updated_at": "2026-08-29T10:00:00Z"
  }
]
```

---

### 2. Create Procurement Project

- **Endpoint**: `POST /api/v1/procurements`
- **Description**: Creates a new procurement initiative in PostgreSQL and records a `procurement_created` audit event.
- **Request Body**:
```json
{
  "name": "Enterprise Security Information & Event Management (SIEM)",
  "description": "Next-generation security analytics and compliance log retention",
  "category": "IT & Software",
  "budget": "250000.00",
  "currency": "USD",
  "deadline": "2026-11-15",
  "evaluation_objective": "Sub-second log ingestion, 1-year hot storage retention, and SOC2 compliance"
}
```

#### Response (`HTTP 201 Created`)
```json
{
  "id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "name": "Enterprise Security Information & Event Management (SIEM)",
  "description": "Next-generation security analytics and compliance log retention",
  "category": "IT & Software",
  "budget": "250000.00",
  "currency": "USD",
  "deadline": "2026-11-15",
  "evaluation_objective": "Sub-second log ingestion, 1-year hot storage retention, and SOC2 compliance",
  "status": "Draft",
  "requirements_count": 0,
  "vendors_count": 0,
  "proposals_count": 0,
  "created_at": "2026-08-29T12:00:00Z",
  "updated_at": "2026-08-29T12:00:00Z"
}
```

---

### 3. Get Project Detail

- **Endpoint**: `GET /api/v1/procurements/{project_id}`
- **Description**: Returns detailed project metadata and current child entity tallies.
- **Path Parameters**:
  - `project_id` (*UUID*, required): Unique project identifier.
- **Errors**: `HTTP 404 Not Found` if project does not exist.

---

### 4. Update Project

- **Endpoint**: `PATCH /api/v1/procurements/{project_id}`
- **Description**: Update project metadata, budget, or status (`Draft`, `Active`, `Closed`).
- **Request Body**:
```json
{
  "status": "Active",
  "budget": "275000.00"
}
```

---

### 5. Workspace Summary Counts

- **Endpoint**: `GET /api/v1/procurements/{project_id}/summary`
- **Description**: Returns live aggregated counts directly from database tables.
#### Response (`HTTP 200 OK`)
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "project_name": "Enterprise Security Information & Event Management (SIEM)",
  "requirements_count": 6,
  "vendors_count": 4,
  "proposals_count": 3,
  "evaluated_proposals_count": 0,
  "pending_reviews_count": 0
}
```
