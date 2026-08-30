# Audit Timeline & Provenance API

## Overview
The Audit API delivers an immutable chronological event log capturing every lifecycle mutation, requirement update, proposal ingestion, reviewer decision, and clarification request across a procurement project.

---

### 1. Get Project Audit Timeline

- **Endpoint**: `GET /api/v1/procurements/{project_id}/audit`
- **Description**: Returns ordered audit events (newest first) for regulatory compliance and procurement provenance.
- **Query Parameters**:
  - `event_type` (*string*, optional): Filter by canonical event type (e.g., `proposal_uploaded`, `evidence_reviewed`).
  - `limit` (*integer*, default `100`, max `500`): Maximum events to return.
  - `skip` (*integer*, default `0`): Pagination offset.

#### Response (`HTTP 200 OK`)
```json
[
  {
    "id": "a1b2c3d4-0001-49e0-8112-9c3f25d84a11",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "event_type": "proposal_uploaded",
    "actor_id": "procurement_officer",
    "entity_type": "proposal",
    "entity_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
    "description": "Proposal 'CloudScale_SIEM_Proposal_v2.pdf' uploaded for vendor 'v1a2b3c4-0001-49e0-8112-9c3f25d84a01'",
    "metadata_json": {
      "filename": "CloudScale_SIEM_Proposal_v2.pdf",
      "size_bytes": 4194304,
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    },
    "timestamp": "2026-08-29T12:15:00Z"
  },
  {
    "id": "a2b3c4d5-0002-49e0-8112-9c3f25d84a12",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "event_type": "vendor_created",
    "actor_id": "system",
    "entity_type": "vendor",
    "entity_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
    "description": "Vendor 'CloudScale Solutions Inc.' registered in procurement project",
    "metadata_json": {
      "vendor_name": "CloudScale Solutions Inc."
    },
    "timestamp": "2026-08-29T12:10:00Z"
  },
  {
    "id": "a3b4c5d6-0003-49e0-8112-9c3f25d84a13",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "event_type": "procurement_created",
    "actor_id": "system",
    "entity_type": "project",
    "entity_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "description": "Procurement project 'Enterprise Security Information & Event Management (SIEM)' initialized",
    "metadata_json": {
      "project_name": "Enterprise Security Information & Event Management (SIEM)",
      "category": "IT & Software"
    },
    "timestamp": "2026-08-29T12:00:00Z"
  }
]
```
