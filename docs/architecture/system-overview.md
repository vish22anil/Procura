# Procura System Overview & Architecture

## 1. Architectural Vision

Procura is an enterprise procurement decision intelligence platform that transforms unstructured vendor proposals and RFQs into structured, verifiable, and auditable procurement intelligence.

---

## 2. Complete End-to-End Workflow

```text
Procurement Project Definition (Name, scope, budget, category, deadline)
       │
       ▼
Requirements & Evaluation Criteria (Mandatory thresholds, weights, benchmarks)
       │
       ▼
Supplier Registry (Registered vendors, contacts, submission tracking)
       │
       ▼
Proposal PDF Ingestion (Binary validation, SHA-256 integrity checksum, local file staging)
       │
       ▼
Document Intelligence (Text streams, layout bounding boxes, table structures)
       │
       ▼
Clause Segmentation & Fact Extraction (Pricing, SLAs, milestones, payment covenants)
       │
       ▼
Deterministic Evaluation Engine (Requirement matching, risk analysis, weighted multi-criteria scoring)
       │
       ▼
Human-in-the-Loop Review (Real PDF canvas inspection, bounding box highlight, Accept / Reject / Clarify)
       │
       ▼
Audit Trail & Provenance (Tamper-evident ISO 8601 event logging, actor attribution)
       │
       ▼
Executive Reporting & Briefing (Printable decision brief, vendor ranking justifications)
       │
       ▼
Human Final Decision (Explicit contract award sign-off, governance rationale, immutable audit record)
```

---

## 3. Core Tiered Architecture

```mermaid
graph TD
    subgraph Client Tier [1. Client Tier (React + TypeScript)]
        FE[React + TypeScript + Vite + Tailwind CSS]
        WORKSPACE[Procurement Workspace - Projects, Requirements, Vendors, Proposals, Evaluation, Reports]
        MATRIX_UI[Comparison Matrix & Live Multi-Vendor Scorecard]
        REVIEW[Human Review & Real PDF Canvas Workspace]
        REPORTS_UI[Executive Brief & Multi-Format Export Center]
    end

    subgraph Gateway Tier [2. API Gateway Tier (FastAPI)]
        API[FastAPI Gateway - /api/v1]
        CORS[CORS Middleware & Security Headers]
        HEALTH[Health Check & Diagnostic Probes]
    end

    subgraph Intelligence Tier [3. Document & Evaluation Intelligence Tier]
        DOC_INGEST[DocumentIngestionService - Layout & Pages]
        CLAUSE_EXTRACT[ClauseExtractionService - Clauses & Facts]
        EVAL_ENGINE[EvaluationService - Matcher, RiskEngine, ScoringEngine]
    end

    subgraph Service Tier [4. Procurement Services Tier]
        PROJECT_SVC[ProjectService - Sourcing Lifecycle]
        REQ_SVC[RequirementService - Criteria & Acceptance]
        VENDOR_SVC[VendorService - Supplier Registry]
        PROP_SVC[ProposalService - Ingestion & Storage]
        REVIEW_SVC[ReviewService - Human Review & Clarifications]
        AUDIT_SVC[AuditService - Immutable Governance Logs]
    end

    subgraph Persistence Tier [5. Persistence Tier (PostgreSQL / SQLAlchemy 2.x)]
        ORM[SQLAlchemy 2.x ORM & Alembic Migrations]
        PG[(PostgreSQL 16 / SQLite Relational Schema)]
    end

    FE -->|HTTP / REST / Pydantic v2| API
    API --> EVAL_ENGINE
    API --> DOC_INGEST
    API --> CLAUSE_EXTRACT
    API --> PROJECT_SVC
    API --> REQ_SVC
    API --> VENDOR_SVC
    API --> PROP_SVC
    API --> REVIEW_SVC
    API --> AUDIT_SVC

    EVAL_ENGINE --> ORM
    DOC_INGEST --> ORM
    CLAUSE_EXTRACT --> ORM
    PROJECT_SVC --> ORM
    REQ_SVC --> ORM
    VENDOR_SVC --> ORM
    PROP_SVC --> ORM
    REVIEW_SVC --> ORM
    AUDIT_SVC --> ORM
    ORM --> PG
```

---

## 4. Human Governance Principle

> [!IMPORTANT]
> **Core Governance Principle:** Rule and AI findings are unverified observations with source evidence citations. Human review is the mandatory validation step before any extracted clause or pricing parameter influences official scoring matrices or contract award decisions. Final procurement awards are never executed automatically; an authorized human officer must provide justification and sign off.
