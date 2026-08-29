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
        WORKSPACE[Procurement Workspace - Projects, Requirements, Vendors, Proposals, Evaluation, Reports]
        REVIEW[Human Review & Evidence Inspector Workspace]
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
        REVIEW_SVC[Review & Clarification Service]
        EVAL_SVC[Evaluation & Comparison Service]
        REPORT_SVC[Reporting & Export Engine]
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
    API --> REVIEW_SVC
    API --> EVAL_SVC
    API --> REPORT_SVC
    API --> AUDIT_SVC

    PROC_SVC --> PG
    VENDOR_SVC --> PG
    PROP_SVC --> BLOB_STORE
    PROP_SVC --> DOC_INGEST

    DOC_INGEST --> OCR_ENGINE
    OCR_ENGINE --> TEXT_NORM
    TEXT_NORM --> CLAUSE_EXTRACT

    CLAUSE_EXTRACT --> CITATION
    CLAUSE_EXTRACT --> REVIEW_SVC
    REVIEW_SVC --> EVAL_SVC

    CITATION --> EVAL_SVC
    CLAUSE_EXTRACT --> RULE_CALC
    CLAUSE_EXTRACT --> RISK_AUDIT
    CLAUSE_EXTRACT --> SEM_MATCH

    SEM_MATCH --> VEC_DB
    EVAL_SVC --> PG
    REPORT_SVC --> BLOB_STORE
    AUDIT_SVC --> PG
```

---

## 3. Human-in-the-Loop Validation Pipeline

```text
Proposal (Unstructured Multi-Vendor PDF Ingestion)
     │
     ▼
Document Processing (Binary Validation, PDF Vectorization & OCR) [Future Implementation]
     │
     ▼
Extraction (Line-Item Pricing, SLA Clauses, Penalties) [Future Implementation]
     │
     ▼
Evidence (Bounding Box Coordinates, Page Anchors, Excerpts) [Future Implementation]
     │
     ▼
Human Review (Procurement Officer Inspector: Accept / Reject / Clarify)
     │
     ▼
Verified Finding (Grounded, Immutable Finding Record)
     │
     ▼
Evaluation (Multi-Vendor Comparison Matrix & Rule Math) [Future Implementation]
     │
     ▼
Audit / Provenance (Cryptographic Timestamps & Action Trails) [Future Implementation]
     │
     ▼
Decision (Executive Award Brief & Sign-off Governance)
```

> [!IMPORTANT]
> **Core Governance Principle:** AI-generated findings are not automatically treated as verified procurement facts. Human review is the mandatory validation step before any extracted clause or pricing parameter influences official scoring matrices or contract award decisions.

---

## 4. Current vs. Planned Implementation Summary

| Component | Status | Current Scope (Active Frontend) | Planned Backend & Intelligence Scope |
| :--- | :--- | :--- | :--- |
| **Interactive Human Review** | Complete (Phase 1.6) | 3-panel split layout (`DocumentPageNavigator`, `EvidenceDocumentViewer`, `FindingInspector`) | Live OCR page sync & finding streaming |
| **Evidence Grounding Foundation** | Complete (Phase 1.6) | `EvidenceHighlightOverlay` & `EvidenceCard` with bounding box support | PDF pixel coordinate annotation pipeline |
| **Clarification Request Workflow**| Complete (Phase 1.6) | `ClarificationRequestModal` with user-entered questions | Vendor portal notification dispatcher |
| **Executive Reporting & Export** | Complete (Phase 1.5) | Executive brief, printable PDF preview (`window.print`), CSV & JSON exports | Server-side cryptographic PDF generation |
| **Comparison Matrix & Evaluation**| Complete (Phase 1.4) | Dynamic vendor columns, sticky requirements, commercial/technical/risk cards | Multi-criteria scoring & deterministic cost math |
| **Document Processing & OCR** | Future Implementation | Dropzone validation & viewer foundation shell | Python PDF table/text extraction service |
| **AI Intelligence & Evaluation** | Future Implementation | Grounding evidence containers ready for coordinates | SLA extraction & RAG citation engine |
