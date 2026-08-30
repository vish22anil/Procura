# Procura Database Data Model

## 1. Overview

Procura uses a normalized PostgreSQL relational database schema designed for enterprise procurement decision intelligence. All primary keys are UUIDs (`uuid.UUID`), and critical financial fields (e.g. `budget`) use `Numeric(15, 2)` for precision. All entities include timezone-aware `created_at` and `updated_at` timestamps.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    PROJECTS ||--o{ REQUIREMENTS : defines
    PROJECTS ||--o{ VENDORS : participates
    PROJECTS ||--o{ PROPOSALS : contains
    PROJECTS ||--o{ AUDIT_EVENTS : logs
    PROJECTS ||--o{ CLARIFICATION_REQUESTS : tracks

    VENDORS ||--o{ PROPOSALS : submits
    VENDORS ||--o{ CLARIFICATION_REQUESTS : receives

    REQUIREMENTS ||--o{ PROPOSAL_FINDINGS : evaluates

    PROPOSALS ||--o{ PROPOSAL_FINDINGS : contains
    PROPOSALS ||--o{ EVIDENCE_REFERENCES : grounds
    PROPOSALS ||--o{ REVIEW_ACTIONS : audits
    PROPOSALS ||--o{ CLARIFICATION_REQUESTS : references

    PROPOSAL_FINDINGS ||--o{ EVIDENCE_REFERENCES : cites
    PROPOSAL_FINDINGS ||--o{ REVIEW_ACTIONS : reviews

    PROJECTS {
        uuid id PK
        string name
        text description
        string category
        numeric budget
        string currency
        date deadline
        text evaluation_objective
        string status
        timestamptz created_at
        timestamptz updated_at
    }

    REQUIREMENTS {
        uuid id PK
        uuid project_id FK
        string name
        text description
        string category
        string importance
        text acceptance_criteria
        timestamptz created_at
        timestamptz updated_at
    }

    VENDORS {
        uuid id PK
        uuid project_id FK
        string name
        string contact_person
        string email
        string phone
        string website
        text description
        string proposal_status
        timestamptz created_at
        timestamptz updated_at
    }

    PROPOSALS {
        uuid id PK
        uuid project_id FK
        uuid vendor_id FK
        string original_filename
        string stored_filename
        string mime_type
        bigint file_size
        string checksum_sha256
        string processing_status
        text notes
        timestamptz uploaded_at
        timestamptz updated_at
    }

    PROPOSAL_FINDINGS {
        uuid id PK
        uuid proposal_id FK
        uuid requirement_id FK
        string finding_type
        string title
        text description
        text extracted_value
        json normalized_value
        float confidence
        string status
        string reviewed_by
        timestamptz reviewed_at
        text review_notes
        timestamptz created_at
        timestamptz updated_at
    }

    EVIDENCE_REFERENCES {
        uuid id PK
        uuid proposal_id FK
        uuid finding_id FK
        integer page_number
        text quoted_text
        json bounding_box
        string extraction_method
        float confidence
        string checksum_sha256
        timestamptz created_at
    }

    REVIEW_ACTIONS {
        uuid id PK
        uuid finding_id FK
        uuid proposal_id FK
        string reviewer
        string action
        text comment
        timestamptz created_at
    }

    CLARIFICATION_REQUESTS {
        uuid id PK
        uuid project_id FK
        uuid proposal_id FK
        uuid vendor_id FK
        uuid requirement_id FK
        uuid finding_id FK
        string subject
        text message
        string status
        string created_by
        timestamptz created_at
        timestamptz updated_at
    }

    AUDIT_EVENTS {
        uuid id PK
        uuid project_id FK
        string event_type
        string actor_id
        string entity_type
        string entity_id
        text description
        json metadata_json
        timestamptz timestamp
    }
```

---

## 3. Entity Specification

### 1. `projects` (ProcurementProject)
- **Purpose**: Root entity representing an enterprise sourcing project.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `name`: VARCHAR(255) (Indexed)
  - `description`: TEXT (Scope description)
  - `category`: VARCHAR(100) (Indexed)
  - `budget`: NUMERIC(15, 2) (Precise monetary allocation)
  - `currency`: VARCHAR(3) (ISO 4217, default `USD`)
  - `deadline`: DATE (Submission deadline cutoff)
  - `evaluation_objective`: TEXT (Strategic goal)
  - `status`: VARCHAR(50) (`Draft`, `Active`, `Under Review`, `Completed`, `Archived`)
  - `created_at`, `updated_at`: TIMESTAMPTZ

### 2. `requirements` (Requirement)
- **Purpose**: Evaluation criteria configured by the procurement team.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> `projects.id`, ON DELETE CASCADE)
  - `name`: VARCHAR(255)
  - `description`: TEXT
  - `category`: VARCHAR(100)
  - `importance`: VARCHAR(50) (`Mandatory`, `High`, `Medium`, `Low`)
  - `acceptance_criteria`: TEXT (Verifiable threshold benchmark)
  - `created_at`, `updated_at`: TIMESTAMPTZ

### 3. `vendors` (Vendor)
- **Purpose**: Supplier/vendor participating in a procurement project.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> `projects.id`, ON DELETE CASCADE)
  - `name`: VARCHAR(255) (Indexed)
  - `contact_person`: VARCHAR(255)
  - `email`: VARCHAR(255)
  - `phone`: VARCHAR(50)
  - `website`: VARCHAR(255)
  - `description`: TEXT
  - `proposal_status`: VARCHAR(50) (`No proposal`, `submitted`, `evaluated`)
  - `created_at`, `updated_at`: TIMESTAMPTZ

### 4. `proposals` (Proposal)
- **Purpose**: Uploaded PDF proposal document and binary provenance.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> `projects.id`, ON DELETE CASCADE)
  - `vendor_id`: UUID (Foreign Key -> `vendors.id`, ON DELETE CASCADE)
  - `original_filename`: VARCHAR(255)
  - `stored_filename`: VARCHAR(255)
  - `mime_type`: VARCHAR(100) (default `application/pdf`)
  - `file_size`: BIGINT (Bytes)
  - `checksum_sha256`: VARCHAR(64) (Indexed for file integrity & duplicate detection)
  - `processing_status`: VARCHAR(50) (`uploaded`, `queued`, `processing`, `analyzed`, `needs_review`, `failed`)
  - `notes`: TEXT
  - `uploaded_at`, `updated_at`: TIMESTAMPTZ

### 5. `proposal_findings` (ProposalFinding)
- **Purpose**: Structured observation or SLA extracted from a proposal requiring human validation.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `proposal_id`: UUID (Foreign Key -> `proposals.id`, ON DELETE CASCADE)
  - `requirement_id`: UUID (Foreign Key -> `requirements.id`, ON DELETE SET NULL)
  - `finding_type`: VARCHAR(50) (`compliance`, `pricing`, `sla`, `risk`, `deviation`)
  - `title`: VARCHAR(255)
  - `description`: TEXT
  - `extracted_value`: TEXT (Raw text)
  - `normalized_value`: JSON (Parsed numeric/boolean data)
  - `confidence`: FLOAT (0.0 to 1.0)
  - `status`: VARCHAR(50) (`pending`, `accepted`, `rejected`, `clarification_requested`)
  - `reviewed_by`: VARCHAR(255) (Reviewer identity)
  - `reviewed_at`: TIMESTAMPTZ
  - `review_notes`: TEXT
  - `created_at`, `updated_at`: TIMESTAMPTZ

### 6. `evidence_references` (EvidenceReference)
- **Purpose**: Grounding citation mapping findings directly to source document coordinates.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `proposal_id`: UUID (Foreign Key -> `proposals.id`, ON DELETE CASCADE)
  - `finding_id`: UUID (Foreign Key -> `proposal_findings.id`, ON DELETE CASCADE)
  - `page_number`: INTEGER (1-indexed)
  - `quoted_text`: TEXT
  - `bounding_box`: JSON (`{"x1": float, "y1": float, "x2": float, "y2": float}`)
  - `extraction_method`: VARCHAR(50) (`ocr_table_parser`, `clause_extractor`, `semantic_matching`, `manual_annotator`)
  - `confidence`: FLOAT (0.0 to 1.0)
  - `checksum_sha256`: VARCHAR(64)
  - `created_at`: TIMESTAMPTZ

### 7. `review_actions` (ReviewAction)
- **Purpose**: Immutable audit log of human review decisions (accept/reject/clarify).
- **Fields**:
  - `id`: UUID (Primary Key)
  - `finding_id`: UUID (Foreign Key -> `proposal_findings.id`, ON DELETE CASCADE)
  - `proposal_id`: UUID (Foreign Key -> `proposals.id`, ON DELETE CASCADE)
  - `reviewer`: VARCHAR(255)
  - `action`: VARCHAR(50) (`accept`, `reject`, `request_clarification`)
  - `comment`: TEXT
  - `created_at`: TIMESTAMPTZ

### 8. `clarification_requests` (ClarificationRequest)
- **Purpose**: Formal RFQ clarification inquiries dispatched to suppliers.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> `projects.id`, ON DELETE CASCADE)
  - `proposal_id`: UUID (Foreign Key -> `proposals.id`, ON DELETE CASCADE)
  - `vendor_id`: UUID (Foreign Key -> `vendors.id`, ON DELETE CASCADE)
  - `requirement_id`: UUID (Foreign Key -> `requirements.id`, ON DELETE SET NULL)
  - `finding_id`: UUID (Foreign Key -> `proposal_findings.id`, ON DELETE SET NULL)
  - `subject`: VARCHAR(255)
  - `message`: TEXT
  - `status`: VARCHAR(50) (`draft`, `sent`, `resolved`)
  - `created_by`: VARCHAR(255)
  - `created_at`, `updated_at`: TIMESTAMPTZ

### 9. `audit_events` (AuditEvent)
- **Purpose**: Immutable chronological audit events for governance and compliance.
- **Fields**:
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> `projects.id`, ON DELETE CASCADE)
  - `event_type`: VARCHAR(100) (Indexed)
  - `actor_id`: VARCHAR(255)
  - `entity_type`: VARCHAR(100)
  - `entity_id`: VARCHAR(36)
  - `description`: TEXT
  - `metadata_json`: JSON
  - `timestamp`: TIMESTAMPTZ (Indexed)
