# Procura

> **Production-Oriented Autonomous AI Procurement Intelligence Platform**

[![Project Status: Foundation Phase](https://img.shields.io/badge/Project%20Status-Foundation%20Phase-blue.svg)](#project-roadmap)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Architecture: Modular Services](https://img.shields.io/badge/Architecture-Modular%20Services-green.svg)](#6-high-level-architecture-placeholder)

---

## 1. Title & Overview

**Procura** is an enterprise-grade AI procurement intelligence platform designed to automate, streamline, and optimize end-to-end organizational procurement workflows. Built for high reliability, auditability, and regulatory compliance, Procura combines autonomous multi-agent orchestration, structured contract intelligence, and multi-vendor RFQ evaluation to deliver verifiable procurement operations.

---

## 2. Product Positioning

*Autonomous, evidence-grounded AI agent orchestration for enterprise procurement, vendor risk analysis, and contract lifecycle optimization.*

---

## 3. Problem Statement

Modern enterprise procurement workflows face several compounding operational inefficiencies:

- **Fragmented RFQ & Sourcing Cycles**: Request for Quote (RFQ) generation, vendor discovery, bid collection, and comparison are heavily manual, error-prone, and slow.
- **Contract Risk & Compliance Blindspots**: Supplier agreements contain complex Service Level Agreements (SLAs), indemnity clauses, pricing escalations, and regulatory covenants that are difficult to extract and audit across thousands of active contracts.
- **Opacity & Lack of Verifiable Evidence**: Conventional automation tools lack granular traceability, making it difficult for compliance officers and auditors to verify why a particular vendor, pricing tier, or contract clause was recommended.
- **Suboptimal Spend Analytics**: Disconnected purchase histories, unindexed vendor catalogues, and lack of real-time market indexing result in significant budget leakages and missed volume discounting.

---

## 4. Proposed Solution

Procura addresses these challenges by introducing a specialized, multi-agent AI system anchored in deterministic business rules, verifiable citation models, and domain-tailored intelligence:

- **Autonomous Agent Workflows**: Coordinated multi-agent clusters handle discrete stages of the procurement lifecycle (RFQ parsing, vendor qualification, price discovery, and compliance auditing).
- **Evidence-Grounded Recommendations**: Every data point, risk assessment, and supplier comparison is linked directly to source documents with page, paragraph, and clause-level provenance.
- **Enterprise-Ready Infrastructure**: Designed with modular FastAPI backends, typed React frontends, robust vector retrieval systems, and strict data isolation guarantees.

---

## 5. Core Capabilities

*(Currently in active development across hackathon milestones)*

- **Intelligent RFQ Synthesis & Ingestion**: Ingest and structure complex unstructured RFQs, technical specifications, and purchase requisitions.
- **Multi-Vendor Bid Analysis & Extraction**: Automated extraction of pricing tables, milestone deliverables, warranty terms, and exceptions from diverse vendor proposals.
- **Contract Risk & SLA Compliance Auditing**: Semantic parsing of legal risk terms, payment schedules, penalty clauses, and regulatory compliance requirements.
- **Supplier Scoring & Decision Matrix**: Weighted multi-factor evaluation models combining past vendor performance, pricing competitiveness, delivery lead times, and financial risk.
- **Auditable Agent Traceability**: Comprehensive execution traces showing step-by-step reasoning, tool calls, retrieved citations, and confidence scoring.

---

## 6. High-Level Architecture (Placeholder)

```
+-----------------------------------------------------------------------------------+
|                                  Client Tier                                      |
|                     React / TypeScript Enterprise Dashboard                       |
|           [Requisition UI]   [Vendor Matrix]   [Contract Risk Explorer]           |
+------------------------------------------+----------------------------------------+
                                           | HTTPS / WSS / REST
+------------------------------------------v----------------------------------------+
|                                API Gateway & App Tier                             |
|                             FastAPI Backend Service                               |
|        [Auth & RBAC]   [Workflow Orchestrator]   [Evidence Engine]   [Audit Logger] |
+---------------------+--------------------+-------------------+--------------------+
                      |                    |                   |
+---------------------v-------+  +---------v---------+  +------v--------------------+
|       AI Agent Pipeline     |  |   Data & Vectors  |  |    Storage & Relational   |
|   (In Development)          |  |                   |  |                           |
| - RFQ Parser Agent          |  | - Qdrant / Vector |  | - PostgreSQL (Relational)  |
| - Bid Comparison Agent      |  |   Store           |  | - Redis (Task / State)    |
| - Contract Risk Agent       |  | - Semantic Index  |  | - Object Store (PDFs)     |
| - Vendor Scorer Agent       |  |                   |  |                           |
+-----------------------------+  +-------------------+  +---------------------------+
```

*Note: Architectural schematics and detailed sequence diagrams will be finalized in `docs/architecture/`.*

---

## 7. Technology Stack (Placeholder)

The platform leverages modern, production-grade enterprise technologies:

| Layer | Component / Technology | Status |
| :--- | :--- | :--- |
| **Frontend** | React, TypeScript, Tailwind CSS, Vite | *Planned / Foundation Phase* |
| **Backend API** | Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy | *Planned / Foundation Phase* |
| **AI / Agent Engine** | LangChain / LangGraph, LiteLLM, Structured JSON Outputs | *Planned / Foundation Phase* |
| **Vector Database** | Qdrant / Chroma / pgvector | *Planned / Foundation Phase* |
| **Relational Database**| PostgreSQL (asyncpg), Redis | *Planned / Foundation Phase* |
| **Evaluation & ML** | Custom Benchmark Suites, Langfuse Tracing | *Planned / Foundation Phase* |
| **Testing** | pytest, pytest-asyncio, Playwright | *Planned / Foundation Phase* |

---

## 8. AI/ML Methodology (Placeholder)

Procura's AI engine is built on deterministic agent principles rather than black-box generation:

- **Strict Schema Enforcement**: Utilizing Pydantic models and constrained decoding to ensure that all LLM outputs match strict enterprise schemas.
- **RAG & Contextual Grounding**: Hybrid dense-sparse retrieval over vector-indexed procurement documents and vendor catalogs.
- **Agent Guardrails**: Automated validation layers to detect hallucinations, verify arithmetic calculations in vendor pricing tables, and flag policy violations.
- **Continuous Evaluation**: Quantitative benchmarking pipelines located in `ml/evaluation/` measuring extraction precision, recall, citation accuracy, and token latency.

---

## 9. Explainability and Evidence Strategy

A core differentiator of Procura is strict, uncompromised explainability:

1. **Document-Level Grounding**: Every extraction references the source document filename, checksum, page number, and bounding coordinates or character offsets.
2. **Confidence Scoring**: Each extracted parameter (e.g., unit price, payment terms, SLA threshold) carries a calibrated confidence metric.
3. **Transparent Decision Logs**: The decision matrix logs the exact weighting, scoring formulas, and intermediate agent considerations leading to a supplier recommendation.
4. **Human-in-the-Loop Verification**: Discrepancies or low-confidence outputs trigger human review workflows before procurement commitments are executed.

---

## 10. Security Considerations (Placeholder)

- **Zero Data Leakage**: Isolated tenant data models and strict parameterization preventing prompt injection and data exfiltration.
- **Role-Based Access Control (RBAC)**: Fine-grained permissions separating procurement officers, financial approvers, auditors, and administrators.
- **Secret & Key Management**: Strictly managed via environment variables; credentials are never persisted in code or git repositories.
- **Audit Logging**: Immutable audit logs capturing all API requests, data ingestion events, agent executions, and user approvals.

---

## 11. Local Development (Placeholder)

*(Environment setup and dependency installation instructions will be activated upon package initialization)*

### Prerequisites
- Python 3.11+
- Node.js 20+ & npm / pnpm
- Git

### Initial Setup Steps (Preview)
1. **Clone the repository**:
   ```bash
   git clone https://github.com/<org>/procura.git
   cd procura
   ```
2. **Configure Environment Variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your local development credentials
   ```
3. **Backend Setup** *(In Development)*:
   ```bash
   cd backend
   # Virtual environment and dependency installation commands will be documented here
   ```
4. **Frontend Setup** *(In Development)*:
   ```bash
   cd frontend
   # Dependency installation and dev server start commands will be documented here
   ```

---

## 12. API Documentation (Placeholder)

Upon backend activation, interactive OpenAPI documentation will be accessible at:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
- **Static Schema Definitions**: `docs/api/`

---

## 13. Live Demo (Placeholder)

- **Demo Deployment URL**: *[In Development - URL to be updated post-deployment]*
- **Staging Environment**: *[In Development]*

---

## 14. Demo Video (Placeholder)

- **Walkthrough Video**: *[In Development - Link to 3-minute hackathon demonstration video]*

---

## 15. Presentation (Placeholder)

- **Slide Deck**: *[In Development - Link to hackathon pitch deck / PDF in `docs/demo/`]*

---

## 16. Project Roadmap

```mermaid
gantt
    title Procura 24-Hour Hackathon Delivery Roadmap
    dateFormat  HH:mm
    axisFormat  %H:%M
    section Phase 1
    Repository Setup & Governance :active, p1, 00:00, 2h
    Data Models & API Contracts   :p2, after p1, 3h
    section Phase 2
    Agent Engine & RAG Pipeline   :p3, after p2, 6h
    Frontend Core & Dashboard     :p4, after p2, 6h
    section Phase 3
    Agent-UI Integration & Evals  :p5, after p3, 4h
    Testing, Polish & Hardening   :p6, after p5, 3h
    section Phase 4
    Demo Recording & Pitch Assets :p7, after p6, 3h
```

- [x] **Phase 1: Foundation & Architecture** (Current)
  - Repository structure and branching governance
  - Issue templates and PR workflows
  - Environment variable definitions and baseline documentation
- [ ] **Phase 2: Core Engine & Services** (In Development)
  - Backend API foundations and database schemas
  - Multi-agent orchestration framework
  - Evaluation datasets and prompt templates
- [ ] **Phase 3: Integration & Experience** (In Development)
  - Frontend dashboard implementation
  - Real-time agent streaming and trace visualization
  - End-to-end integration testing
- [ ] **Phase 4: Hardening & Showcase** (In Development)
  - Performance tuning and error handling
  - Benchmark evaluation reporting
  - Demo video and presentation delivery

---

## 17. Team Roles & Responsibilities

Our two-developer team operates with clear ownership areas to maximize delivery velocity:

| Role | Developer | Core Responsibilities |
| :--- | :--- | :--- |
| **AI Systems & Backend Lead** | Developer 1 | Backend API architecture, multi-agent orchestration, vector indexing, RAG pipelines, ML evaluations, and database schemas. |
| **Product & Full-Stack Lead** | Developer 2 | Frontend dashboard architecture, UI/UX interaction design, API client integration, trace visualizations, and presentation assets. |

---

## 18. Contribution Workflow

All development follows our strict issue-first and peer-review process. Please review [CONTRIBUTING.md](CONTRIBUTING.md) for full instructions on:
- Issue creation and categorization
- Feature branch naming (`feat/`, `fix/`, `ml/`, `docs/`)
- Conventional commit message rules
- Peer code review protocol and testing requirements

---

## 19. License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for complete details.

Copyright (c) 2026 Procura Contributors.
