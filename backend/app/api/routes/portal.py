"""
Supplier-facing endpoints. No login: the private link token identifies one supplier on one RFQ.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.rfq import QuotationSubmit
from app.services import rfq_service
from app.services.audit_service import AuditService

router = APIRouter()


def _view(supplier) -> dict:
    rfq = supplier.rfq
    fields = (
        "number", "title", "buyer_company", "buyer_contact", "currency", "delivery_location",
        "required_by", "quote_deadline", "payment_days", "warranty_months", "certifications", "items", "notes",
    )
    return {
        "rfq": {f: getattr(rfq, f) for f in fields},
        "supplier_name": supplier.name,
        "nda_text": rfq_service.NDA_TEXT,
        "declaration_text": rfq_service.DECLARATION_TEXT,
        "closed_reason": rfq_service.closed_reason(rfq),
        "quotation": supplier.quotation and {
            **supplier.quotation.content, "content_hash": supplier.quotation.content_hash
        },
    }


@router.get("/portal/{token}")
def open_enquiry(token: str, db: Session = Depends(get_db)):
    supplier = rfq_service.supplier_by_token(db, token)
    if not supplier.opened_at:
        supplier.opened_at = datetime.now(timezone.utc)
        db.commit()
        AuditService.log_event(
            db, supplier.rfq.project_id, "rfq_opened", f"supplier:{supplier.email}", "supplier",
            f"{supplier.name} opened the enquiry.", entity_id=supplier.id,
        )
    return _view(supplier)


@router.post("/portal/{token}/quotation", status_code=201)
def submit(token: str, data: QuotationSubmit, db: Session = Depends(get_db)):
    supplier = rfq_service.supplier_by_token(db, token)
    rfq_service.submit_quotation(db, supplier, data)
    return _view(supplier)
