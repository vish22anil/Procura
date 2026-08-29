# Procura System Overview & Architecture

## 1. Architectural Vision

Procura is designed as a modular, production-ready enterprise procurement decision intelligence platform. Its goal is to transform unstructured vendor proposals and RFQs into structured, comparable, and verifiable procurement intelligence.

---

## 2. Core Tiered Architecture

The current foundation and planned layers are organized into clean vertical boundaries:

```mermaid
graph TD
    subgraph Client Tier [1. Client Tier (Active - Foundation)]
        FE[React + TypeScript + Vite + Tailwind CSS]
        UI_STATE[Real-time Connection & Health Monitor]
    end

    subgraph Gateway Tier [2. API Gateway & Application Tier (Active - Foundation)]
        API[FastAPI Gateway - /api/v1]
        CORS[CORS Middleware & Security Headers]
        HEALTH[Health Check & Diagnostic Probes]
    end

    subgraph Service Tier [3. Business Services Tier (Phase 2)]
        PROC_SVC[Procurement Orchestration Service]
        VENDOR_SVC[Vendor Registry & Scoring Service]
        DOC_SVC[Document Ingestion & Parsing Service]
        AUDIT_SVC[Provenance & Audit Trail Service]
    end

    subgraph Intelligence Tier [4. AI & Intelligence Layer (Phase 2 & 3 - Planned)]
        DOC_EXTRACT[Unstructured Document Extraction Engine]
        SEM_MATCH[Semantic Chunking & Vector Matching]
        RULE_CALC[Deterministic Formula & Spend Engine]
        RISK_AUDIT[Contract SLA & Risk Evaluation Model]
        CITATION[Evidence & Bounding-Box Grounding Engine]
    end

    subgraph Persistence Tier [5. Persistence & Vector Storage (Configured)]
        PG[(PostgreSQL - Relational Data / Alembic)]
        REDIS[(Redis - Task Queue / Cache)]
        VEC_DB[(Qdrant / Vector Database)]
    end

    FE -->|HTTP / JSON / VITE_API_BASE_URL| API
    UI_STATE -.->|GET /api/v1/health| HEALTH
    API --> CORS
    API --> PROC_SVC
    API --> VENDOR_SVC
    API --> DOC_SVC
    API --> AUDIT_SVC

    PROC_SVC --> PG
    PROC_SVC --> REDIS
    DOC_SVC --> DOC_EXTRACT
    DOC_SVC --> VEC_DB
    VENDOR_SVC --> RULE_CALC
    DOC_EXTRACT --> CITATION
    DOC_EXTRACT --> RISK_AUDIT
```

---

## 3. Layer Breakdown

### Layer 1: Frontend (Client Tier)
- **Status**: Active (Phase 1 Foundation)
- **Stack**: React 18, TypeScript, Vite, Tailwind CSS.
- **Responsibilities**:
  - Delivers an enterprise-grade dark green (`#064E3B`) and neutral light visual interface.
  - Implements real-time backend reachability detection via `/api/v1/health`.
  - Maintains strict state separation, responsive layout shells, and accessible controls.

### Layer 2: API Gateway (Application Tier)
- **Status**: Active (Phase 1 Foundation)
- **Stack**: Python 3.11+, FastAPI, Pydantic v2, Pydantic Settings.
- **Responsibilities**:
  - Environment-based dynamic configuration and CORS management.
  - Diagnostic health and readiness probes (`/api/v1/health`).
  - Standardized error handling, input validation, and OpenAPI documentation (`/docs`, `/redoc`).

### Layer 3: Business Services Tier
- **Status**: Scheduled for Phase 2
- **Stack**: Pure Python domain services with dependency injection.
- **Responsibilities**:
  - RFQ and project lifecycle management.
  - Vendor onboarding, qualification baselines, and historical scorecards.
  - Proposal versioning and structured evaluation records.

### Layer 4: Intelligence & AI Layer
- **Status**: Scheduled for Phase 2 & 3 (Planned)
- **Stack**: Python document processing, vector indexing, rule calculators, and structured LLM extractors.
- **Where it fits**:
  - Sits directly beneath the Document Ingestion Service and above the Persistence Layer.
  - Ingests raw PDFs/DOCX, converts them into normalized text spans with positional metadata.
  - Executes rule-based deterministic pricing checks combined with semantic vector retrieval.
  - Enforces strict grounding: every extracted figure or clause must carry source coordinates, page references, and confidence intervals.

### Layer 5: Persistence Tier
- **Status**: Configured & Ready for Schema Migrations (Phase 2)
- **Stack**: PostgreSQL (relational storage), SQLAlchemy ORM, Alembic migrations, Redis (caching/tasks), Qdrant (vector embeddings).
- **Responsibilities**:
  - Relational storage for projects, vendors, bids, and audit trails.
  - Isolated vector collections for contract clauses and procurement items.

---

## 4. Current vs. Planned Implementation Summary

| Component | Phase 1 Status (Current) | Future Phase (Planned) |
| :--- | :--- | :--- |
| **Frontend Shell** | Implemented (Sidebar, Header, Dashboard, Real Health Poller) | Full RFQ editor, Proposal Matrix, Risk Diff Viewer |
| **FastAPI Backend** | Implemented (`/api/v1/health`, CORS, Pydantic settings) | Domain routers (`/procurements`, `/vendors`, `/proposals`) |
| **Database & ORM** | Configured (SQLAlchemy base, engine session, Alembic setup) | Business entities, migrations, and relationship models |
| **Intelligence Engine** | Architectural placeholders defined | PDF parser, contract risk scorer, vendor decision matrix |
| **Automated Tests** | Pytest health checks passing (100%) | End-to-end service integration and deterministic eval tests |
