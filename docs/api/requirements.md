# Requirements Criteria API

## Overview
The Requirements API defines evaluation standards, technical specifications, SLA requirements, and compliance benchmarks configured by procurement teams.

---

### 1. List Requirements for Project

- **Endpoint**: `GET /api/v1/procurements/{project_id}/requirements`
- **Description**: Retrieve all evaluation criteria defined for a specific procurement project.

#### Response (`HTTP 200 OK`)
```json
[
  {
    "id": "c1f2e3d4-0001-4a5b-8c9d-112233445566",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "name": "SOC 2 Type II Compliance",
    "description": "Vendor must supply a clean SOC 2 Type II audit report issued within the past 12 months.",
    "category": "Security & Compliance",
    "importance": "Mandatory",
    "acceptance_criteria": "Unqualified auditor opinion from accredited auditing firm",
    "created_at": "2026-08-29T12:05:00Z",
    "updated_at": "2026-08-29T12:05:00Z"
  }
]
```

---

### 2. Create Requirement

- **Endpoint**: `POST /api/v1/procurements/{project_id}/requirements`
- **Description**: Creates a new requirement and records a `requirement_created` audit event.
- **Request Body**:
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "name": "99.99% Monthly Availability SLA",
  "description": "Platform must guarantee 99.99% monthly service uptime with financial credits for downtime.",
  "category": "SLA & Availability",
  "importance": "Mandatory",
  "acceptance_criteria": "5% service credit for each 30 minutes of unexcused monthly downtime"
}
```

#### Response (`HTTP 201 Created`)
```json
{
  "id": "c2f3e4d5-0002-4a5b-8c9d-112233445577",
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "name": "99.99% Monthly Availability SLA",
  "description": "Platform must guarantee 99.99% monthly service uptime with financial credits for downtime.",
  "category": "SLA & Availability",
  "importance": "Mandatory",
  "acceptance_criteria": "5% service credit for each 30 minutes of unexcused monthly downtime",
  "created_at": "2026-08-29T12:06:00Z",
  "updated_at": "2026-08-29T12:06:00Z"
}
```

---

### 3. Update Requirement

- **Endpoint**: `PATCH /api/v1/procurements/{project_id}/requirements/{requirement_id}`
- **Description**: Updates criteria parameters and emits a `requirement_updated` audit event.

---

### 4. Delete Requirement

- **Endpoint**: `DELETE /api/v1/procurements/{project_id}/requirements/{requirement_id}`
- **Response**: `HTTP 204 No Content`
