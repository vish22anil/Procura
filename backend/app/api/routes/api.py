from fastapi import APIRouter, Depends
from app.api.deps import require_officer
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
    auth,
    portal,
    rfqs,
)

api_router = APIRouter()

# Everything added to this router needs a logged-in officer
protected = APIRouter(dependencies=[Depends(require_officer)])

# Public: health, login and the supplier portal
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(portal.router, tags=["Supplier Portal"])

# 1. Health Diagnostics
api_router.include_router(health.router, tags=["Health"])

# 2. Procurement Projects & Workspace Summary
protected.include_router(
    procurements.router,
    prefix="/procurements",
    tags=["Procurements"],
)

# 3. Requirements Criteria Management
protected.include_router(
    requirements.router,
    tags=["Requirements"],
)

# 4. Supplier / Vendor Registry
protected.include_router(
    vendors.router,
    tags=["Vendors"],
)

# 5. Proposal Ingestion & File Upload
protected.include_router(
    proposals.router,
    tags=["Proposals"],
)

# 6. Clause Intelligence & Deterministic Facts
protected.include_router(
    clauses.router,
    tags=["Clause Intelligence & Facts"],
)

# 7. Requirement Matching & Multi-Vendor Evaluation Engine
protected.include_router(
    evaluation.router,
    tags=["Requirement Matching & Multi-Vendor Evaluation"],
)

# 8. Human Review & Clarification Requests
protected.include_router(
    review.router,
    tags=["Human Review & Clarifications"],
)

# 9. Audit Timeline & Provenance
protected.include_router(
    audit.router,
    tags=["Audit & Provenance"],
)

# 10. RFQs, purchase orders, tasks and settings
protected.include_router(rfqs.router, tags=["RFQs"])

api_router.include_router(protected)
