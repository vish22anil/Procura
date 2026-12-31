import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import require_officer
from app.core.security import hash_link_token, new_link_token
from app.db.session import get_db
from app.models.rfq import Rfq
from app.models.setting import ScoringSetting
from app.models.user import User
from app.schemas.rfq import ApproveRequest, RfqCreate, ScoringSettings
from app.services import rfq_service
from app.services.audit_service import AuditService

router = APIRouter()


@router.get("/rfqs")
def list_rfqs(db: Session = Depends(get_db)):
    rfqs = db.query(Rfq).order_by(Rfq.created_at.desc()).all()
    return [rfq_service.serialize_rfq(r) for r in rfqs]


@router.post("/rfqs", status_code=201)
def create_rfq(data: RfqCreate, db: Session = Depends(get_db), officer: User = Depends(require_officer)):
    rfq, links = rfq_service.create_rfq(db, data, officer)
    return {**rfq_service.serialize_rfq(rfq), "links": links}


@router.get("/rfqs/{rfq_id}")
def get_rfq(rfq_id: uuid.UUID, db: Session = Depends(get_db)):
    return rfq_service.serialize_rfq(rfq_service.get_rfq(db, rfq_id))


@router.post("/rfqs/{rfq_id}/suppliers/{supplier_id}/link")
def renew_link(
    rfq_id: uuid.UUID,
    supplier_id: uuid.UUID,
    db: Session = Depends(get_db),
    officer: User = Depends(require_officer),
):
    """Issues a new private link. The previous one stops working."""
    rfq = rfq_service.get_rfq(db, rfq_id)
    supplier = next((s for s in rfq.suppliers if s.id == supplier_id), None)
    if not supplier:
        raise HTTPException(404, "Supplier not found.")
    token = new_link_token()
    supplier.token_hash = hash_link_token(token)
    db.commit()
    AuditService.log_event(
        db, rfq.project_id, "supplier_link_renewed", officer.email, "supplier",
        f"Issued a new link to {supplier.name}.", entity_id=supplier.id,
    )
    return {"token": token}


@router.post("/rfqs/{rfq_id}/approve")
def approve(
    rfq_id: uuid.UUID,
    data: ApproveRequest,
    db: Session = Depends(get_db),
    officer: User = Depends(require_officer),
):
    rfq = rfq_service.get_rfq(db, rfq_id)
    rfq_service.approve(db, rfq, data.supplier_id, data.justification, officer.email)
    return rfq_service.serialize_rfq(rfq)


@router.get("/tasks")
def pending_tasks(db: Session = Depends(get_db)):
    """What the officer should look at next."""
    today = date.today()
    tasks = []
    for rfq in db.query(Rfq).order_by(Rfq.quote_deadline.asc()).all():
        if rfq.purchase_order:
            continue
        signed = sum(1 for s in rfq.suppliers if s.quotation)
        waiting = len(rfq.suppliers) - signed
        days_left = (rfq.quote_deadline - today).days
        if signed and (waiting == 0 or days_left < 0):
            kind, text = "approve", f"{signed} quotation(s) ready to compare and approve"
        elif days_left < 0:
            kind, text = "overdue", "Deadline passed with no quotations"
        else:
            kind, text = "waiting", f"{signed} of {len(rfq.suppliers)} received, {days_left} day(s) left"
        tasks.append({"rfq_id": rfq.id, "number": rfq.number, "title": rfq.title, "kind": kind, "text": text})
    order = {"approve": 0, "overdue": 1, "waiting": 2}
    return sorted(tasks, key=lambda t: order[t["kind"]])


@router.get("/settings/scoring", response_model=ScoringSettings)
def get_scoring(db: Session = Depends(get_db)):
    saved = db.get(ScoringSetting, 1)
    if not saved:
        return ScoringSettings(technical_weight=45, commercial_weight=40, risk_weight=15, min_coverage=50)
    return ScoringSettings.model_validate(saved, from_attributes=True)


@router.put("/settings/scoring", response_model=ScoringSettings)
def save_scoring(data: ScoringSettings, db: Session = Depends(get_db)):
    saved = db.get(ScoringSetting, 1) or ScoringSetting(id=1)
    for field, value in data.model_dump().items():
        setattr(saved, field, value)
    db.add(saved)
    db.commit()
    return data
