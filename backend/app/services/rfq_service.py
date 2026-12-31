import hashlib
import json
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_link_token, new_link_token
from app.models.procurement import ProcurementProject
from app.models.rfq import PurchaseOrder, Quotation, Rfq, RfqSupplier
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.rfq import QuotationSubmit, RfqCreate
from app.services.audit_service import AuditService

NDA_TEXT = (
    "The supplier agrees to keep the buyer's drawings, specifications, quantities, prices and other "
    "information shared for this enquiry confidential, to use it only to prepare a quotation and fulfil "
    "any resulting order, and not to share it with others without the buyer's written consent. "
    "This obligation continues for three years from the date of signing."
)
DECLARATION_TEXT = (
    "I confirm that I am authorised to quote for my company, that the details given are correct, "
    "and that the prices stay valid for 30 days from the date of signing."
)


def _next_number(prefix: str) -> str:
    return f"{prefix}-{date.today().year}-{uuid.uuid4().hex[:6].upper()}"


def content_hash(content: dict) -> str:
    return hashlib.sha256(json.dumps(content, sort_keys=True).encode()).hexdigest()


def get_rfq(db: Session, rfq_id: uuid.UUID) -> Rfq:
    rfq = db.get(Rfq, rfq_id)
    if not rfq:
        raise HTTPException(404, "RFQ not found.")
    return rfq


def create_rfq(db: Session, data: RfqCreate, officer: User) -> tuple[Rfq, dict]:
    project = ProcurementProject(
        name=data.title, category=data.category, currency=data.currency,
        deadline=data.quote_deadline, status="Active",
    )
    db.add(project)
    db.flush()

    rfq = Rfq(
        project_id=project.id,
        number=_next_number("RFQ"),
        buyer_company=officer.company,
        buyer_contact=f"{officer.name} <{officer.email}>",
        items=[item.model_dump() for item in data.items],
        **data.model_dump(exclude={"items", "suppliers"}),
    )
    links = {}
    for invite in data.suppliers:
        vendor = Vendor(project_id=project.id, name=invite.name, email=invite.email)
        db.add(vendor)
        db.flush()
        token = new_link_token()
        supplier = RfqSupplier(
            vendor_id=vendor.id, name=invite.name, email=invite.email, token_hash=hash_link_token(token)
        )
        rfq.suppliers.append(supplier)
        links[invite.email] = token
    db.add(rfq)
    db.commit()

    AuditService.log_event(
        db, project.id, "rfq_created", officer.email, "rfq",
        f"Created {rfq.number} and invited {len(data.suppliers)} supplier(s).", entity_id=rfq.id,
    )
    return rfq, links


def supplier_by_token(db: Session, token: str) -> RfqSupplier:
    supplier = db.query(RfqSupplier).filter(RfqSupplier.token_hash == hash_link_token(token)).first()
    if not supplier:
        raise HTTPException(404, "This link is not valid. Please ask the buyer for a new one.")
    return supplier


def closed_reason(rfq: Rfq) -> Optional[str]:
    if rfq.purchase_order:
        return "An order has already been placed for this enquiry."
    if date.today() > rfq.quote_deadline:
        return "The deadline for this enquiry has passed."
    return None


def submit_quotation(db: Session, supplier: RfqSupplier, data: QuotationSubmit) -> Quotation:
    rfq = supplier.rfq
    if supplier.quotation:
        raise HTTPException(409, "A signed quotation has already been submitted.")
    if reason := closed_reason(rfq):
        raise HTTPException(409, reason)
    if len(data.unit_prices) != len(rfq.items):
        raise HTTPException(422, "Please give a price for every item.")

    lines = [
        {**item, "unit_price": price, "amount": round(item["quantity"] * price, 2)}
        for item, price in zip(rfq.items, data.unit_prices)
    ]
    subtotal = round(sum(line["amount"] for line in lines), 2)
    gst_amount = round(subtotal * data.gst_percent / 100, 2)
    content = {
        "rfq_number": rfq.number,
        "supplier_name": supplier.name,
        "currency": rfq.currency,
        "lines": lines,
        "subtotal": subtotal,
        "gst_amount": gst_amount,
        "total": round(subtotal + gst_amount, 2),
        "nda_text": NDA_TEXT,
        "declaration_text": DECLARATION_TEXT,
        "signed_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        **data.model_dump(exclude={"unit_prices"}),
    }
    quotation = Quotation(content=content, content_hash=content_hash(content))
    supplier.quotation = quotation
    db.commit()

    AuditService.log_event(
        db, rfq.project_id, "quotation_signed", f"supplier:{supplier.email}", "quotation",
        f"{supplier.name} signed and submitted a quotation for {rfq.number}.",
        entity_id=quotation.id, metadata={"content_hash": quotation.content_hash},
    )
    return quotation


def quotation_flags(rfq: Rfq, content: dict) -> list[str]:
    """Plain-language points the officer should check before choosing."""
    flags = []
    arrival = date.fromisoformat(content["signed_at"][:10]) + timedelta(days=content["delivery_days"])
    if arrival > rfq.required_by:
        flags.append(f"Delivery is {(arrival - rfq.required_by).days} day(s) after the required date")
    if content["warranty_months"] < rfq.warranty_months:
        flags.append(f"Warranty is {content['warranty_months']} months, you asked for {rfq.warranty_months}")
    offered = {c.strip().lower() for c in content["certifications"]}
    missing = [c for c in rfq.certifications if c.strip().lower() not in offered]
    if missing:
        flags.append("Missing certification: " + ", ".join(missing))
    if content["advance_percent"] > 0:
        flags.append(f"Asks for {content['advance_percent']:g}% advance payment")
    if content["payment_days"] < rfq.payment_days:
        flags.append(f"Wants payment in {content['payment_days']} days, you offered {rfq.payment_days}")
    return flags


def serialize_rfq(rfq: Rfq) -> dict:
    totals = [s.quotation.content["total"] for s in rfq.suppliers if s.quotation]
    lowest = min(totals) if totals else None
    order = rfq.purchase_order

    suppliers = []
    for s in rfq.suppliers:
        quotation = None
        if s.quotation:
            content = s.quotation.content
            quotation = {
                **content,
                "flags": quotation_flags(rfq, content),
                "is_lowest": content["total"] == lowest,
                "content_hash": s.quotation.content_hash,
                "unchanged": content_hash(content) == s.quotation.content_hash,
            }
        suppliers.append({
            "id": s.id, "name": s.name, "email": s.email,
            "status": "signed" if s.quotation else "opened" if s.opened_at else "waiting",
            "quotation": quotation,
        })

    fields = (
        "id", "project_id", "number", "title", "category", "buyer_company", "buyer_contact", "currency",
        "delivery_location", "required_by", "quote_deadline", "payment_days", "warranty_months",
        "certifications", "items", "notes", "created_at",
    )
    return {
        **{f: getattr(rfq, f) for f in fields},
        "status": "ordered" if order else "comparing" if totals else "waiting",
        "suppliers": suppliers,
        "purchase_order": order and {
            "number": order.number, "supplier_id": order.supplier_id, "approved_by": order.approved_by,
            "justification": order.justification, "created_at": order.created_at,
        },
    }


def approve(db: Session, rfq: Rfq, supplier_id: uuid.UUID, justification: str, officer_email: str) -> None:
    if rfq.purchase_order:
        raise HTTPException(409, "A purchase order already exists for this RFQ.")
    supplier = next((s for s in rfq.suppliers if s.id == supplier_id), None)
    if not supplier or not supplier.quotation:
        raise HTTPException(422, "Choose a supplier who has submitted a signed quotation.")
    if content_hash(supplier.quotation.content) != supplier.quotation.content_hash:
        raise HTTPException(409, "This quotation was changed after signing and cannot be approved.")

    rfq.purchase_order = PurchaseOrder(
        supplier_id=supplier.id, number=_next_number("PO"),
        approved_by=officer_email, justification=justification,
    )
    project = db.get(ProcurementProject, rfq.project_id)
    project.status = "awarded"
    db.commit()

    AuditService.log_event(
        db, rfq.project_id, "purchase_order_approved", officer_email, "purchase_order",
        f"Approved {rfq.purchase_order.number} for {supplier.name}: {justification}",
        entity_id=rfq.purchase_order.id,
    )
