from fastapi import APIRouter
from app.api.routes import (
    health,
    procurements,
    requirements,
    vendors,
    proposals,
    review,
    audit,
    clauses,
    evaluation,
)

api_router = APIRouter()

# 1. Health Diagnostics
api_router.include_router(health.router, tags=["Health"])

# 2. Procurement Projects & Workspace Summary
api_router.include_router(
    procurements.router,
    prefix="/procurements",
    tags=["Procurements"],
)

# 3. Requirements Criteria Management
api_router.include_router(
    requirements.router,
    tags=["Requirements"],
)

# 4. Supplier / Vendor Registry
api_router.include_router(
    vendors.router,
    tags=["Vendors"],
)

# 5. Proposal Ingestion & File Upload
api_router.include_router(
    proposals.router,
    tags=["Proposals"],
)

# 6. Clause Intelligence & Deterministic Facts
api_router.include_router(
    clauses.router,
    tags=["Clause Intelligence & Facts"],
)

# 7. Requirement Matching & Multi-Vendor Evaluation Engine
api_router.include_router(
    evaluation.router,
    tags=["Requirement Matching & Multi-Vendor Evaluation"],
)

# 8. Human Review & Clarification Requests
api_router.include_router(
    review.router,
    tags=["Human Review & Clarifications"],
)

# 9. Audit Timeline & Provenance
api_router.include_router(
    audit.router,
    tags=["Audit & Provenance"],
)
