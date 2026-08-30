# Executive Reporting, Decision Governance & Audit Export API

## Overview
The Reports and Decision Governance API provides verifiable, tamper-evident executive decision packages, multi-criteria vendor rankings, formal human award decisions, and compliance audit trail exports in CSV and JSON formats.

---

### 1. Executive Report Summary

- **Endpoint**: `GET /api/v1/procurements/{project_id}/reports/summary`
- **Description**: Returns verified project parameters, requirement counts, proposal ingestion metrics, evaluation status, vendor scorecards, human review summaries, and award decision metadata.
- **Data Integrity**: If evaluation has not run, `evaluation_status` returns `"pending"`. If no decision has been made, `decision` returns `null`.

#### Response (`HTTP 200 OK`)
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "project_name": "Enterprise Cloud Migration",
  "category": "Cloud Infrastructure",
  "budget": 500000.0,
  "currency": "USD",
  "deadline": "2026-10-15",
  "status": "awarded",
  "created_at": "2026-08-30T10:00:00Z",
  "requirements_count": 8,
  "mandatory_requirements_count": 3,
  "vendors_count": 2,
  "proposals_count": 2,
  "processed_proposals_count": 2,
  "evaluation_status": "completed",
  "vendors": [
    {
      "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
      "vendor_name": "Apex Global Systems",
      "overall_score": 88.5,
      "technical_score": 92.0,
      "commercial_score": 85.0,
      "risk_score": 87.0,
      "coverage_percentage": 100.0,
      "ranking_eligible": true,
      "rank": 1,
      "mandatory_failures": [],
      "risk_findings": [],
      "recommendation_reason": "Highest overall weighted score with 100% mandatory compliance."
    }
  ],
  "review_summary": {
    "total_findings": 6,
    "accepted_count": 5,
    "rejected_count": 1,
    "clarification_count": 0,
    "pending_count": 0
  },
  "audit_events_count": 14,
  "decision": {
    "selected_vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
    "selected_vendor_name": "Apex Global Systems",
    "comment": "Awarded contract to Apex Global Systems based on superior SLA uptime covenants and lower total cost of ownership.",
    "reviewer": "chief_procurement_officer",
    "finalized_at": "2026-08-30T12:00:00Z"
  }
}
```

---

### 2. Finalize Procurement Award Decision

- **Endpoint**: `POST /api/v1/procurements/{project_id}/decision`
- **Description**: Records a formal human procurement contract award with governance justification notes. Validates that the selected vendor belongs to the project and has an uploaded proposal. Emits a canonical `decision_finalized` audit event.

#### Request Body
```json
{
  "selected_vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "comment": "Awarded contract to Apex Global Systems based on superior SLA uptime covenants and lower total cost of ownership.",
  "reviewer": "chief_procurement_officer"
}
```

#### Response (`HTTP 200 OK`)
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "status": "awarded",
  "selected_vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "selected_vendor_name": "Apex Global Systems",
  "comment": "Awarded contract to Apex Global Systems based on superior SLA uptime covenants and lower total cost of ownership.",
  "reviewer": "chief_procurement_officer",
  "finalized_at": "2026-08-30T12:00:00Z"
}
```

---

### 3. Export Project Audit Trail

- **Endpoint**: `GET /api/v1/procurements/{project_id}/audit/export`
- **Query Parameters**:
  - `format`: `"csv"` (default) or `"json"`
- **Response Headers**:
  - `Content-Disposition: attachment; filename="audit_trail_{project_id}.csv"` (or `.json`)
- **Description**: Downloads chronological, tamper-evident audit records.

#### CSV Schema
```csv
event_id,timestamp,event_type,actor_id,project_id,entity_type,entity_id,description,metadata
```

#### JSON Schema
```json
[
  {
    "event_id": "a1b2c3d4-0001-49e0-8112-9c3f25d84a01",
    "timestamp": "2026-08-30T10:00:00Z",
    "event_type": "procurement_created",
    "actor_id": "system",
    "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "entity_type": "project",
    "entity_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
    "description": "Created procurement project 'Enterprise Cloud Migration'.",
    "metadata": {}
  }
]
```

---

### 4. Export Complete Project Dataset (JSON)

- **Endpoint**: `GET /api/v1/procurements/{project_id}/export`
- **Description**: Exports the full structured hierarchy of project specifications, requirements, suppliers, proposals, evaluation scorecards, and audit logs.
