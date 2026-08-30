# Human Review & Clarifications API

## Overview
The Review API supports human-in-the-loop verification of extracted findings against grounded physical PDF evidence citations, logging immutable reviewer actions, serving raw PDF documents for canvas inspection, and authoring formal vendor clarification inquiries.

---

### 1. Stream Original Proposal PDF

- **Endpoint**: `GET /api/v1/proposals/{proposal_id}/document`
- **Alternative**: `GET /api/v1/procurements/{project_id}/proposals/{proposal_id}/document`
- **Content-Type**: `application/pdf`
- **Description**: Securely streams the stored PDF document for direct rendering on HTML5 canvas in the Human Review Workspace. Validates proposal existence and prevents path traversal.

---

### 2. List Proposal Findings

- **Endpoint**: `GET /api/v1/proposals/{proposal_id}/findings`
- **Description**: Returns all extracted proposal findings along with page numbers, quoted text, confidence scores, and bounding box coordinates.

#### Response (`HTTP 200 OK`)
```json
[
  {
    "id": "f1a2b3c4-0001-49e0-8112-9c3f25d84a11",
    "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
    "requirement_id": "c2f3e4d5-0002-4a5b-8c9d-112233445577",
    "finding_type": "sla",
    "title": "99.95% Monthly Service Availability Commitment",
    "description": "Proposal offers 99.95% uptime against requested 99.9% benchmark.",
    "status": "pending",
    "confidence": 0.94,
    "reviewed_by": null,
    "reviewed_at": null,
    "evidence_references": [
      {
        "id": "e1a2b3c4-0001-49e0-8112-9c3f25d84a11",
        "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
        "page_number": 3,
        "quoted_text": "Supplier guarantees monthly production availability of not less than 99.95% excluding scheduled maintenance.",
        "bounding_box": {
          "x1": 72.0,
          "y1": 340.5,
          "x2": 520.0,
          "y2": 380.0
        },
        "extraction_method": "clause_extractor",
        "confidence": 0.96
      }
    ]
  }
]
```

---

### 3. Submit Review Action

- **Endpoint**: `POST /api/v1/findings/{finding_id}/review`
- **Alternative**: `POST /api/v1/proposals/{proposal_id}/findings/{finding_id}/review`
- **Description**: Records an immutable reviewer decision (`accept`, `reject`, `request_clarification`), updates finding verification status, and logs an `evidence_reviewed` audit event.
- **Request Body**:
```json
{
  "action": "accept",
  "reviewer": "lead_procurement_officer",
  "comment": "Verified against RFP Appendix B SLA terms."
}
```

#### Response (`HTTP 200 OK`)
```json
{
  "id": "r1a2b3c4-0001-49e0-8112-9c3f25d84a99",
  "finding_id": "f1a2b3c4-0001-49e0-8112-9c3f25d84a11",
  "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
  "reviewer": "lead_procurement_officer",
  "action": "accept",
  "comment": "Verified against RFP Appendix B SLA terms.",
  "created_at": "2026-08-29T12:20:00Z"
}
```

---

### 4. Draft Clarification Request

- **Endpoint**: `POST /api/v1/clarifications`
- **Alternative**: `POST /api/v1/proposals/{proposal_id}/clarifications`
- **Description**: Drafts a structured vendor RFQ clarification inquiry.
- **Request Body**:
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
  "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "requirement_id": "c2f3e4d5-0002-4a5b-8c9d-112233445577",
  "finding_id": "f1a2b3c4-0001-49e0-8112-9c3f25d84a11",
  "subject": "SLA Availability Gap Inquiry",
  "message": "Section 4.1 outlines 99.95% availability. Can your enterprise tier support 99.99% without custom engineering?",
  "created_by": "lead_procurement_officer"
}
```

#### Response (`HTTP 201 Created`)
```json
{
  "id": "q1a2b3c4-0001-49e0-8112-9c3f25d84a77",
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
  "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "requirement_id": "c2f3e4d5-0002-4a5b-8c9d-112233445577",
  "finding_id": "f1a2b3c4-0001-49e0-8112-9c3f25d84a11",
  "subject": "SLA Availability Gap Inquiry",
  "message": "Section 4.1 outlines 99.95% availability. Can your enterprise tier support 99.99% without custom engineering?",
  "status": "draft",
  "created_by": "lead_procurement_officer",
  "created_at": "2026-08-29T12:21:00Z"
}
```
