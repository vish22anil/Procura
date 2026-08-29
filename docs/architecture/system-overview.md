# Procura System Overview & Architecture

## 1. Architectural Vision

Procura is designed as a modular, production-ready enterprise procurement decision intelligence platform. Its goal is to transform unstructured vendor proposals and RFQs into structured, comparable, and verifiable procurement intelligence.

---

## 2. Core Tiered Architecture

The application is structured into clearly separated vertical tiers:

```mermaid
graph TD
    subgraph Client Tier [1. Client Tier (Active - Phase 1 & 2)]
        FE[React + TypeScript + Vite + Tailwind CSS]
        WORKSPACE[Procurement Workspace - Projects, Requirements, Vendors, Proposals]
        UI_STATE[Real-time Connection & Health Monitor]
    end

    subgraph Gateway Tier [2. API Gateway Tier (Active - Foundation)]
        API[FastAPI Gateway - /api/v1]
        CORS[CORS Middleware & Security Headers]
        HEALTH[Health Check & Diagnostic Probes]
    end

    subgraph Service Tier [3. Procurement Services Tier (Backend Roadmap)]
        PROC_SVC[Procurement Orchestration Service]
        VENDOR_SVC[Vendor Registry & Scoring Service]
        PROP_SVC[Proposal Lifecycle Service]
        AUDIT_SVC[Provenance & Audit Trail Service]
    end

    subgraph Document Tier [4. Document Processing Layer (Future Implementation)]
        DOC_INGEST[PDF Ingestion & Binary Validator]
        OCR_ENGINE[OCR & Table Extractor]
        TEXT_NORM[Text Span Normalization & Chunking]
    end

    subgraph Intelligence Tier [5. Intelligence & Evaluation Layer (Future Implementation)]
        CLAUSE_EXTRACT[Structured Clause & SLA Extractor]
        RULE_CALC[Deterministic Formula & Cost Calculator]
        SEM_MATCH[Semantic Benchmark & Vector Matcher]
        RISK_AUDIT[Contract Risk & SLA Compliance Auditor]
        CITATION[Bounding-Box Evidence Grounding Engine]
    end

    subgraph Persistence Tier [6. Persistence & Storage Tier (Configured)]
        PG[(PostgreSQL - Relational Entities & Alembic)]
        BLOB_STORE[(Object Store - PDF Proposal Binaries)]
        REDIS[(Redis - Task Queue / Cache)]
        VEC_DB[(Qdrant - Vector Embeddings)]
    end

    FE -->|HTTP / REST / VITE_API_BASE_URL| API
    UI_STATE -.->|GET /api/v1/health| HEALTH
    API --> CORS
    API --> PROC_SVC
    API --> VENDOR_SVC
    API --> PROP_SVC
    API --> AUDIT_SVC

    PROC_SVC --> PG
    VENDOR_SVC --> PG
    PROP_SVC --> BLOB_STORE
    PROP_SVC --> DOC_INGEST

    DOC_INGEST --> OCR_ENGINE
    OCR_ENGINE --> TEXT_NORM
    TEXT_NORM --> CLAUSE_EXTRACT

    CLAUSE_EXTRACT --> CITATION
    CLAUSE_EXTRACT --> RULE_CALC
    CLAUSE_EXTRACT --> RISK_AUDIT
    CLAUSE_EXTRACT --> SEM_MATCH

    SEM_MATCH --> VEC_DB
    AUDIT_SVC --> PG
```

---

## 3. Layer Breakdown & Execution Flow

```text
Frontend (Client Layer)
   │
   ▼
API Gateway (FastAPI)
   │
   ▼
Procurement Services (Project, Vendor & Proposal Domain Services)
   │
   ▼
Document Processing (PDF Ingestion, OCR & Table Structuring) [Future Implementation]
   │
   ▼
Intelligence Layer (Extraction, Grounded Citations, Deterministic Calculations) [Future Implementation]
   │
   ▼
Database & Storage (PostgreSQL, Blob Store, Qdrant Vector DB)
```

### Layer 1: Frontend (Client Tier)
- **Status**: Active (Phase 1 Foundation & Phase 2 Procurement Workspace)
- **Stack**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Capabilities**:
  - Executive dashboard with dark green enterprise identity (`#064E3B`).
  - Project directory with empty states and creation validation.
  - Project Workspace with multi-tab navigation: Overview, Requirements, Vendors, and Proposals.
  - Proposal management interface with PDF drag-and-drop dropzone, file size & type validation, and preview viewer foundation.

### Layer 2: API Gateway (Application Tier)
- **Status**: Active (Phase 1 Foundation)
- **Stack**: Python 3.11+, FastAPI, Pydantic v2, Pydantic Settings.
- **Responsibilities**:
  - Environment-based dynamic configuration and CORS management.
  - Diagnostic health and readiness probes (`GET /api/v1/health`).
  - Standardized OpenAPI documentation (`/docs`, `/redoc`).

### Layer 3: Procurement Services Tier
- **Status**: Planned (Backend Phase)
- **Responsibilities**:
  - Project lifecycle orchestration (`/procurements`).
  - Vendor onboarding and proposal association (`/vendors`).
  - Proposal metadata records and multi-part upload handling (`/proposals`).

### Layer 4: Document Processing Layer
- **Status**: Future Implementation (Phase 3 Backend)
- **Responsibilities**:
  - Validates and parses raw PDF binary streams.
  - Extracts text spans, structured tables, and paragraph coordinate boxes.
  - Normalizes multi-vendor proposal formats for downstream extraction.

### Layer 5: Intelligence & AI Layer
- **Status**: Future Implementation (Phase 3 & 4)
- **Responsibilities**:
  - Structured extraction of SLA parameters, pricing schedules, and penalty covenants.
  - Deterministic pricing calculations and comparison matrices (no hallucinated totals).
  - Grounded citations linking extracted facts directly back to PDF source coordinates.

### Layer 6: Persistence Tier
- **Status**: Scaffolding configured (SQLAlchemy ORM base & Alembic setup)
- **Responsibilities**:
  - Relational storage for projects, requirements, vendors, proposals, and audit logs.
  - Object/blob storage for uploaded PDF proposal documents.
  - Vector database (Qdrant) for semantic clause retrieval.

---

## 4. Current vs. Planned Implementation Summary

| Component | Phase Status | Current Implementation | Planned Scope |
| :--- | :--- | :--- | :--- |
| **Frontend Dashboard & Shell** | Phase 1 (Complete) | Layout, Sidebar, Header, Live `/health` Poller | Real-time SSE event streaming |
| **Procurement Projects & Creation** | Phase 2 (Complete) | Form validation, project listing, and empty states | Backend REST API integration |
| **Requirements Management** | Phase 2 (Complete) | Category & importance tagging, criteria cards | Automated RFQ criteria extraction |
| **Vendor Directory** | Phase 2 (Complete) | Registry table, contact info, proposal tracking | Supplier compliance verification |
| **Proposal Upload & Workspace** | Phase 2 (Complete) | Drag-and-drop PDF dropzone, file validation, viewer foundation | Multipart backend upload & OCR staging |
| **Document Processing & OCR** | Phase 3 (Planned) | Viewer shell & pipeline stage placeholders | Python PDF table/text extraction service |
| **AI Intelligence & Evaluation**| Phase 4 (Planned) | Analysis summary & evidence placeholders | Deterministic decision matrix & RAG citations |
