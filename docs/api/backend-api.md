# Procura Backend API & Persistence Specification

## 1. Architectural Overview
The Procura Backend provides high-throughput, ACID-compliant REST APIs powered by FastAPI, SQLAlchemy 2.x, PostgreSQL, and Pydantic v2 schemas. It manages the entire procurement decision lifecycle from sourcing projects, criteria definition, supplier onboarding, and proposal upload to deterministic clause intelligence and audit trail provenance.

---

## 2. Entity Relationship Model

```mermaid
erDiagram
    PROJECTS ||--o{ REQUIREMENTS : defines
    PROJECTS ||--o{ VENDORS : participates
    PROJECTS ||--o{ PROPOSALS : contains
    PROJECTS ||--o{ AUDIT_EVENTS : logs
    PROJECTS ||--o{ CLARIFICATION_REQUESTS : records
    VENDORS ||--o{ PROPOSALS : submits
    PROPOSALS ||--o{ DOCUMENT_PAGES : has_pages
    DOCUMENT_PAGES ||--o{ CLAUSES : segments
    CLAUSES ||--o{ PROCUREMENT_FACTS : extracts
    PROPOSALS ||--o{ PROPOSAL_FINDINGS : contains
    PROPOSAL_FINDINGS ||--o{ EVIDENCE_REFERENCES : cites
    PROPOSAL_FINDINGS ||--o{ REVIEW_ACTIONS : receives
```

### Relational Schema Summary
- **`projects`**: Root procurement record tracking name, category, budget, currency, deadline, and status.
- **`requirements`**: Evaluative criteria linked to a project (`Mandatory`, `Important`, `Optional`).
- **`vendors`**: Participating suppliers with contacts and submission status.
- **`proposals`**: Staged vendor bid documents with SHA-256 checksums, storage paths, and processing states.
- **`document_pages`**: Extracted pages preserving physical dimensions (points), text streams, tables, and bounding boxes.
- **`clauses`**: Segmented contract sections classified into categories (`pricing`, `sla`, `warranty`, `payment_terms`, etc.).
- **`procurement_facts`**: Normalized quantitative facts (`price`, `sla`, `contract_duration`, `payment_percentage`, etc.) grounded with exact page citations.
- **`proposal_findings`**: Evaluative statements citing requirement compliance.
- **`evidence_references`**: Vector bounding box citations `[x1, y1, x2, y2]` grounding findings on specific pages.
- **`review_actions`**: Immutable audit logs of human review decisions (`accept`, `reject`, `request_clarification`).
- **`clarification_requests`**: Formal inquiries dispatched to suppliers.
- **`audit_events`**: Chronological event logs recording every lifecycle action across the platform.

---

## 3. Core REST API Endpoints

### A. Health & Diagnostics
- `GET /api/v1/health`: System health probe, active environment, and version timestamp.

### B. Procurement Projects (`/api/v1/procurements`)
- `GET /api/v1/procurements`: Paginated list of sourcing projects with status filtering.
- `POST /api/v1/procurements`: Initialize a new project and log `procurement_created` audit event.
- `GET /api/v1/procurements/{id}`: Detailed project metadata and budget constraints.
- `PATCH /api/v1/procurements/{id}`: Update project scope, budget, or deadline.
- `DELETE /api/v1/procurements/{id}`: Cascading deletion of project and child entities.
- `GET /api/v1/procurements/{id}/summary`: Real entity counts (requirements, vendors, proposals, reviews).

### C. Requirements (`/api/v1/procurements/{id}/requirements`)
- `GET /api/v1/procurements/{id}/requirements`: List requirements for project.
- `POST /api/v1/procurements/{id}/requirements`: Create requirement and record `requirement_created`.
- `PATCH /api/v1/requirements/{id}`: Update criteria and log `requirement_updated`.
- `DELETE /api/v1/requirements/{id}`: Remove requirement.

### D. Suppliers / Vendors (`/api/v1/procurements/{id}/vendors`)
- `GET /api/v1/procurements/{id}/vendors`: List participating vendors.
- `POST /api/v1/procurements/{id}/vendors`: Register vendor and record `vendor_created`.
- `PATCH /api/v1/vendors/{id}`: Update vendor contact information.
- `DELETE /api/v1/vendors/{id}`: Remove vendor.

### E. Proposals (`/api/v1/procurements/{id}/proposals`)
- `GET /api/v1/procurements/{id}/proposals`: List staged proposal documents.
- `POST /api/v1/procurements/{id}/proposals`: Multipart PDF upload (PDF magic-byte validation, SHA-256 calculation, and storage).
- `GET /api/v1/proposals/{id}`: Retrieve proposal metadata and cryptographic checksum.
- `DELETE /api/v1/proposals/{id}`: Remove proposal and delete stored file.

### F. Clause Intelligence & Facts (`/api/v1/proposals/{id}/`)
- `POST /api/v1/proposals/{id}/extract`: Trigger deterministic clause segmentation and fact extraction (idempotent).
- `GET /api/v1/proposals/{id}/clauses`: Get segmented clauses with optional `category` filter.
- `GET /api/v1/proposals/{id}/facts`: Get extracted structured facts with optional `fact_type` filter.
- `GET /api/v1/proposals/{id}/evidence/{fact_id}`: Retrieve grounded evidence citation with bounding box coordinates.

### G. Human Review & Clarifications (`/api/v1/proposals/{id}/`)
- `GET /api/v1/proposals/{id}/findings`: List findings with grounding evidence citations.
- `POST /api/v1/proposals/{id}/findings/{fid}/review`: Record immutable review action (`accept`, `reject`, `request_clarification`).
- `POST /api/v1/proposals/{id}/clarifications`: Dispatch formal clarification request.

### H. Audit Timeline (`/api/v1/procurements/{id}/audit`)
- `GET /api/v1/procurements/{id}/audit`: Immutable chronological event stream with event-type filtering.

---

## 4. Error Handling & Standard Status Codes

All endpoints return structured JSON errors with descriptive details:
- `HTTP 400 Bad Request`: Unprocessed documents or invalid parameters.
- `HTTP 404 Not Found`: Entity with specified UUID not found.
- `HTTP 413 Payload Too Large`: Uploaded file exceeds 25 MB ceiling.
- `HTTP 422 Unprocessable Content`: Failed magic-byte check or Pydantic validation error.
- `HTTP 500 Internal Server Error`: Server exception with sanitized message.

---

## 5. Database Migrations Workflow

Alembic manages versioned database migrations in `backend/alembic/versions/`:

```powershell
# 1. Apply latest migrations
alembic upgrade head

# 2. Revert last migration
alembic downgrade -1

# 3. View migration history
alembic history
```
