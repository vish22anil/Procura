# Vendors Registry API

## Overview
The Vendors API manages participating supplier registrations, contact details, portal links, and submission readiness states.

---

### 1. List Vendors for Project

- **Endpoint**: `GET /api/v1/procurements/{project_id}/vendors`
- **Description**: Retrieve all registered vendors participating in a procurement project.

#### Response (`HTTP 200 OK`)
```json
[
  {
    "id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "name": "CloudScale Solutions Inc.",
    "contact_person": "Jane Doe",
    "email": "enterprise-sales@cloudscale.example.com",
    "phone": "+1-555-0144",
    "website": "https://cloudscale.example.com",
    "description": "Tier-1 managed cloud infrastructure and enterprise security partner",
    "proposal_status": "No proposal",
    "created_at": "2026-08-29T12:10:00Z",
    "updated_at": "2026-08-29T12:10:00Z"
  }
]
```

---

### 2. Register Vendor

- **Endpoint**: `POST /api/v1/procurements/{project_id}/vendors`
- **Description**: Registers a supplier under the project and emits a `vendor_created` audit event.
- **Request Body**:
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "name": "Apex Cyber Defense Ltd",
  "contact_person": "Mark Vance",
  "email": "rfp@apexdefense.example.com",
  "phone": "+1-555-0188",
  "website": "https://apexdefense.example.com",
  "description": "SOC 2 certified continuous threat monitoring supplier"
}
```

#### Response (`HTTP 201 Created`)
```json
{
  "id": "v2a3b4c5-0002-49e0-8112-9c3f25d84a02",
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "name": "Apex Cyber Defense Ltd",
  "contact_person": "Mark Vance",
  "email": "rfp@apexdefense.example.com",
  "phone": "+1-555-0188",
  "website": "https://apexdefense.example.com",
  "description": "SOC 2 certified continuous threat monitoring supplier",
  "proposal_status": "No proposal",
  "created_at": "2026-08-29T12:11:00Z",
  "updated_at": "2026-08-29T12:11:00Z"
}
```

---

### 3. Delete Vendor

- **Endpoint**: `DELETE /api/v1/procurements/{project_id}/vendors/{vendor_id}`
- **Response**: `HTTP 204 No Content`
