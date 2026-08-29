# ADR-001: Initial System Architecture & Technology Stack

- **Status**: Accepted
- **Deciders**: Procura Engineering Team (2 Developers)
- **Date**: 2026-08-29
- **Context**: AI Solutions Hackathon — Phase 1 Application Foundation

---

## 1. Context and Problem Statement

The Procura platform requires a resilient, scalable, and type-safe architecture capable of handling unstructured document ingestion, automated procurement calculations, multi-agent AI extraction, and high-density enterprise dashboard visualizations within an intensive development lifecycle.

We needed to establish standard technology selections across client, server, persistence, and intelligence layers while ensuring rapid iteration between two collaborating engineers.

---

## 2. Decision Matrix & Technology Selections

### 2.1 Frontend: React + TypeScript + Vite + Tailwind CSS
- **Decision**: Adopt React with TypeScript, bundled by Vite and styled using Tailwind CSS.
- **Rationale**:
  - **Type Safety**: TypeScript provides end-to-end typing for procurement schemas, proposal entities, and API responses.
  - **Developer Velocity**: Vite offers instant HMR (Hot Module Replacement) and optimized build times.
  - **Component Density**: Tailwind CSS allows rapid creation of custom enterprise UI themes (e.g., custom dark green `#064E3B` and neutral light surfaces) without bloated CSS runtime overhead.
- **Alternatives Considered**: Next.js (unnecessary SSR complexity for internal dashboard MVP), Plain JavaScript (rejected due to high defect risks in data tables).

### 2.2 Backend API: Python + FastAPI
- **Decision**: Adopt Python 3.11+ with FastAPI.
- **Rationale**:
  - **Ecosystem Convergence**: Python is the native ecosystem for AI, ML, document parsing (PDF/DOCX), and vector libraries. Having the backend in Python avoids inter-process serialization overhead between the API and intelligence services.
  - **Performance**: FastAPI's async runtime (Starlette + Pydantic) provides high throughput with native async I/O.
  - **Auto-Documentation**: Generates compliant OpenAPI / Swagger specifications directly from Pydantic schemas.
- **Alternatives Considered**: Node.js/Express (weak AI/ML library ecosystem), Django (too monolithic for rapid agent micro-orchestration).

### 2.3 Persistence & ORM: PostgreSQL + SQLAlchemy + Alembic
- **Decision**: Adopt PostgreSQL with SQLAlchemy 2.0 and Alembic migrations.
- **Rationale**:
  - **Relational Integrity**: Procurement requires ACID guarantees for pricing records, vendor profiles, audit trails, and contract agreements.
  - **Extensibility**: PostgreSQL supports native JSONB querying and `pgvector` for embedding storage if dedicated vector databases are not required.
  - **Clean ORM Lifecycle**: SQLAlchemy's dependency injection model (`get_db`) allows mockable test sessions and clean separation from API routing logic.
- **Alternatives Considered**: MongoDB (unsuitable for complex multi-vendor relational joins), SQLite (retained for lightweight local testing, but Postgres remains target standard).

### 2.4 Intelligence & AI Strategy: Pure Python Services (Modular & Grounded)
- **Decision**: Build document parsing, rule calculators, and AI orchestration as decoupled Python modules.
- **Rationale**:
  - **Strict Explainability**: Every extracted line-item or SLA metric must reference verifiable page/span coordinates.
  - **Deterministic Rule Calculation**: Financial and scoring algorithms are separated from LLM generation to prevent hallucinations.
  - **Incremental Adoption**: Allows rule-based calculators and regex/NLP parsers to function reliably before integrating LLM providers in Phase 2.

---

## 3. Current Implementation vs. Planned Components

| Component | Current Implementation (Phase 1) | Future Planned Scope (Phase 2+) |
| :--- | :--- | :--- |
| **Frontend** | React Shell, Navigation, Stats Placeholders, Real Health Poller | RFQ builder, Vendor comparison matrix, Citation modal |
| **Backend** | FastAPI app, CORS, Pydantic settings, `/api/v1/health` | Domain routers (`/procurements`, `/vendors`, `/proposals`) |
| **Database** | SQLAlchemy Declarative Base, Session Dependency, Alembic Setup | Entity models (Procurement, Vendor, Proposal, RiskAssessment) |
| **Intelligence**| Architecture boundary defined | Structured PDF parser, LangGraph agent workflows, vector embeddings |

---

## 4. Consequences and Governance

- **Positive**:
  - Strict separation of concerns allows both developers to work concurrently (Frontend vs. Backend/ML).
  - Production-quality typing from day one prevents schema drift.
  - Test suites and health checks are integrated immediately.
- **Tradeoffs**:
  - Requires maintaining consistent Pydantic models on backend and TypeScript interfaces on frontend.
  - Environment variables must be kept strictly synced with `.env.example`.
