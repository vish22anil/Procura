# Procura — Enterprise AI Procurement Intelligence Platform

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![Backend Tests](https://img.shields.io/badge/pytest-74%20passed-brightgreen.svg)]()
[![Frontend TypeScript](https://img.shields.io/badge/TypeScript-Strict%200%20errors-blue.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Verifiable, evidence-grounded procurement decision intelligence with deterministic multi-vendor evaluation, real PDF canvas provenance, human-in-the-loop governance, and immutable audit trails.**

---

## 1. Executive Overview

**Procura** is an enterprise procurement intelligence platform that transforms unstructured vendor proposals and RFQs into structured, verifiable, and auditable procurement intelligence.

Procura enforces strict **evidence grounding**: every extracted price, SLA metric, and compliance claim is tied directly to source document coordinates, rendered on a high-fidelity PDF canvas, verified by human officers, and recorded in a tamper-evident audit log before an official contract award can be finalized.

Built for factories, industrial units and automotive suppliers. The officer stays in charge: Procura collects and lines up the information, and a person makes every decision.

### Enquiry to purchase order

1. Create an enquiry (RFQ) with items, dates, terms and required certifications.
2. Send each supplier their private link. They need no account.
3. The supplier fills in prices, accepts the NDA, signs on screen and submits.
4. Compare quotations side by side. Differences from your terms are pointed out.
5. Choose a supplier, record why, and print the purchase order.

The on-screen signature records intent and a tamper check. It is not an Aadhaar eSign or a certificate-based digital signature.

**First run:** open the app and create the officer account. Set `SECRET_KEY` and `CORS_ORIGINS` before deploying.

---

## 2. Key Capabilities & Innovations

- **Real Document Intelligence & PDF Streaming**: Upload real PDF proposals with cryptographic SHA-256 integrity validation, page layout segmentation, and streaming HTML5 canvas rendering via `pdfjs-dist`.
- **Deterministic Clause & Fact Extraction**: Identifies commercial pricing, SLA uptime covenants, payment terms, warranties, and milestones without hallucination.
- **Multi-Criteria Deterministic Evaluation Engine**:
  - **Requirement Matching**: Compares extracted parameters against mandatory and weighted criteria (`gte`, `lte`, `eq`, `contains`).
  - **Risk Engine**: Automated checks for mandatory breaches, liability caps, unknown terms, and advance payment penalties.
  - **Weighted Scoring**: Multi-dimensional scorecards (Technical 45%, Commercial 40%, Risk 15%) with minimum coverage gating (40%) and mandatory requirement disqualification.
- **Evidence-Grounded Human Review**: 3-panel review workspace featuring side-by-side proposal inspector, interactive PDF bounding-box highlights, and formal `Accept`, `Reject`, or `Request Clarification` actions.
- **Executive Decision Brief & Multi-Format Export**: 10-section decision-grade executive brief (`/reports/preview`) and one-click exports in PDF, Requirements CSV, Project JSON, and Audit Trail CSV/JSON.
- **Human Award Governance**: Formal contract award workflow requiring officer authorization notes and emitting canonical `decision_finalized` audit records.

---

## 3. End-to-End User Journey

```text
Procurement Workspace
       │
       ▼
1. Define Requirements & Criteria (Mandatory thresholds, weights, benchmarks)
       │
       ▼
2. Register Suppliers (Vendor profiles, points of contact, submission tracking)
       │
       ▼
3. Ingest Proposal PDFs (Binary signature check, SHA-256 checksum, local staging)
       │
       ▼
4. Automatic Processing Pipeline (Layout segmentation, clause detection, fact extraction)
       │
       ▼
5. Evaluation Engine (Requirement matching, risk analysis, multi-criteria scoring & ranking)
       │
       ▼
6. Human-in-the-Loop Review (Real PDF canvas inspection, bounding box highlight, Accept / Reject / Clarify)
       │
       ▼
7. Executive Brief & Scorecards (Dimension breakdowns, ranking justifications, audit timeline)
       │
       ▼
8. Multi-Format Export (Printable PDF brief, Criteria CSV, Project JSON, Audit CSV / JSON)
       │
       ▼
9. Human Award Decision (Official supplier award, governance rationale, immutable audit record)
```

---

## 4. System Architecture

```mermaid
graph TD
    subgraph Client Tier [1. Client Tier (React 18 + TypeScript + Vite + Tailwind CSS)]
        WORKSPACE[Procurement Management - Projects, Requirements, Suppliers]
        PDF_VIEWER[EvidenceDocumentViewer - Real PDF Canvas via pdfjs-dist]
        HIGHLIGHT[EvidenceHighlightOverlay - Bounding Box Coordinate Mapping]
        MATRIX[Evaluation Matrix - Multi-Vendor Scorecards & Dimension Breakdown]
        REVIEW[Human Review Workspace - Accept / Reject / Clarify]
        REPORTS[Reports & Export Center - 10-Section Decision Brief & CSV/JSON Exports]
    end

    subgraph Gateway Tier [2. API Gateway Tier (FastAPI)]
        ROUTER[FastAPI /api/v1 - REST Endpoints]
        CORS[CORS Security Headers]
        HEALTH[Health & Diagnostic Probes]
    end

    subgraph Intelligence Tier [3. Intelligence & Extraction Tier]
        DOC_INGEST[DocumentIngestionService - Layout & Page Segmentation]
        CLAUSE_EXTRACT[ClauseExtractionService - Clauses & Quantitative Facts]
        EVAL_ENGINE[EvaluationService - RequirementMatcher, RiskEngine, ScoringEngine]
    end

    subgraph Service Tier [4. Domain Services Tier]
        PROJECT_SVC[ProjectService]
        REQ_SVC[RequirementService]
        VENDOR_SVC[VendorService]
        PROP_SVC[ProposalService & StorageService]
        REVIEW_SVC[ReviewService]
        AUDIT_SVC[AuditService]
    end

    subgraph Persistence Tier [5. Persistence Tier (PostgreSQL / SQLite)]
        ORM[SQLAlchemy 2.x & Alembic Migrations]
        DB[(Relational Database)]
    end

    WORKSPACE --> ROUTER
    PDF_VIEWER --> ROUTER
    HIGHLIGHT --> ROUTER
    MATRIX --> ROUTER
    REVIEW --> ROUTER
    REPORTS --> ROUTER

    ROUTER --> DOC_INGEST
    ROUTER --> CLAUSE_EXTRACT
    ROUTER --> EVAL_ENGINE
    ROUTER --> PROJECT_SVC
    ROUTER --> REQ_SVC
    ROUTER --> VENDOR_SVC
    ROUTER --> PROP_SVC
    ROUTER --> REVIEW_SVC
    ROUTER --> AUDIT_SVC

    DOC_INGEST --> ORM
    CLAUSE_EXTRACT --> ORM
    EVAL_ENGINE --> ORM
    PROJECT_SVC --> ORM
    REQ_SVC --> ORM
    VENDOR_SVC --> ORM
    PROP_SVC --> ORM
    REVIEW_SVC --> ORM
    AUDIT_SVC --> ORM
    ORM --> DB
```

---

## 5. Technology Stack

- **Backend**: FastAPI, Python 3.11+, SQLAlchemy 2.x, Alembic, Pydantic v2, PyPDF, PDFPlumber, Pytest, HTTPX.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, `pdfjs-dist`, Lucide Icons, Axios.
- **Storage & Database**: PostgreSQL 16 (production) with automatic SQLite zero-dependency local fallback.
- **Quality & Verification**: 74 automated backend tests (100% pass rate) + TypeScript strict mode (0 build errors).

---

## 6. Getting Started Locally

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### 1. Clone & Configure Environment
```bash
# Clone the repository
git clone https://github.com/vish22anil/Procura.git
cd Procura

# Configure environment variables
cp .env.example .env
```

### 2. Backend Setup
```bash
# Create and activate virtual environment
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Run migrations (or use SQLite automatic initialization)
alembic upgrade head

# Start FastAPI development server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API documentation is available at `http://127.0.0.1:8000/docs`.

### 3. Frontend Setup
```bash
# In a separate terminal
cd frontend
npm install

# Start Vite development server
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 7. Seeding Hackathon Demo Data

Procura includes a reproducible seed script that creates a realistic enterprise procurement scenario with genuine PDF documents, multi-criteria evaluations, evidence citations, and audit logs:

```bash
# Run from repository root with backend virtual environment active
python backend/scripts/seed_demo_data.py
```

This seeds:
1. **Sourcing Project**: *"Enterprise Cloud & Cybersecurity Modernization"* (\$1.8M budget).
2. **Requirements**: 99.99% Mandatory Uptime SLA, SOC 2 Type II Compliance, 12-Month Delivery, Commercial Pricing.
3. **3 Suppliers**:
   - **Apex Cloud Infrastructure**: Fully compliant, 99.99% SLA, \$1.45M (Rank #1).
   - **NovaScale Networks**: \$1.15M, but only offers 99.90% SLA (Disqualified due to mandatory SLA breach).
   - **Vanguard Enterprise**: Fully compliant, \$1.72M (Rank #2).
4. **Grounded Evidence Citations**: Highlighted bounding boxes on PDF canvas.
5. **Full Audit Trail**: Chronological event logs from project creation to evaluation.

---

## 8. Verification & Testing Commands

### Backend Automated Test Suite
```bash
pytest backend/tests -v
```
*Expected: 74 passed in ~5 seconds.*

### Frontend Production Build Validation
```bash
npm run build --prefix frontend
```
*Expected: `✓ built in ~5s` with 0 TypeScript/compilation errors.*

---

## 9. Hackathon Demo Walkthrough Path

1. **Dashboard**: Navigate to `http://localhost:5173` — view active projects and system health.
2. **Project Workspace**: Open *"Enterprise Cloud & Cybersecurity Modernization"*.
3. **Requirements & Criteria**: Inspect mandatory benchmarks (99.99% SLA, SOC 2 Type II).
4. **Suppliers & Proposals**: View staged proposals; click *"Upload Proposal"* to upload any real vendor PDF.
5. **Evaluation Matrix**: Review dimension breakdowns (Technical 45%, Commercial 40%, Risk 15%) and notice NovaScale disqualified for mandatory SLA breach.
6. **Human Review Workspace**: Click *"Review Evidence"* on Apex Cloud $\rightarrow$ view real PDF streaming, click an extracted finding $\rightarrow$ PDF navigates to page 2 with bounding box overlay highlighted $\rightarrow$ click *"Accept"* with comment.
7. **Executive Brief**: Open *"Reports"* tab $\rightarrow$ view executive summary, dimension justifications, and live audit timeline.
8. **Export Center**: Click *"Export Project Data (JSON)"* or *"Export Audit Trail (CSV)"* to download verifiable records.
9. **Final Decision Sign-Off**: Click *"Finalize Decision"* $\rightarrow$ select Apex Cloud $\rightarrow$ input award justification $\rightarrow$ sign off $\rightarrow$ project transitions to *"awarded"* status and emits immutable `decision_finalized` audit event.
10. **Print Preview**: Click *"Print Executive Brief"* for printable 10-section decision package.

## Free hosting (Render + Neon)

1. Create a free Postgres project on Neon and copy its connection string.
2. On Render choose New, then Blueprint, and pick this repository. Paste the connection string as `DATABASE_URL`.
3. After the first deploy, copy `SETUP_CODE` from the service's Environment tab and use it to create your officer account.

Things to know about the free plans: the site sleeps after 15 minutes without visitors and takes about a minute to wake. Uploaded PDFs are stored in the database, so they survive restarts. Scanned PDFs are read with OCR, which is slow on the free instance.

