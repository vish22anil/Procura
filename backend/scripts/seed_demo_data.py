"""
Reproducible Demo Seed Script for Procura Enterprise Procurement Intelligence Platform.
Generates realistic multi-vendor scenarios with genuine PDF files, multi-criteria evaluations,
grounded evidence citations, and tamper-evident audit logs.

Usage:
    python backend/scripts/seed_demo_data.py
"""

import io
import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

# Ensure backend root is in sys.path
backend_root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_root))

from sqlalchemy.orm import Session
import pypdf
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.db.upgrade import add_missing_columns
from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.user import User
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference
from app.models.audit import AuditEvent
from app.services.audit_service import AuditService
from app.services import proposal_files
from app.services.storage_service import storage_service
from app.services.pdf_validator import PDFValidator
from app.services.proposal_processing_service import ProposalProcessingService
from app.intelligence.evaluation.service import EvaluationService


# Sample project from the first version of this script
OLD_SAMPLE = "Enterprise Cloud & Cybersecurity Modernization"


def create_demo_pdf(vendor_name: str, pricing_text: str, sla_text: str, compliance_text: str, sla_page: int) -> bytes:
    """
    Creates a two page text PDF. The uptime sentence is placed where the demo evidence box points.
    """
    sla_line = f"The supplier commits to {sla_text} for all supplied machines."
    pages = [
        [(740, f"{vendor_name} - Technical and Commercial Proposal"),
         (700, "Section 1: Pricing Summary"), (682, f"Total contract price {pricing_text} total."),
         (646, "Section 2: Compliance"), (628, f"Certifications held: {compliance_text}."),
         (592, "Section 3: Implementation Timeline"), (574, "Delivery within 9 months, including commissioning.")],
        [(740, f"{vendor_name} - Service Terms")],
    ]
    pages[sla_page - 1] += [(590, "Section 4: Service Level Agreement"), (572, sla_line)] if sla_page == 2 else [(548, "Section 4: Service Level Agreement"), (530, sla_line)]

    writer = pypdf.PdfWriter()
    font = writer._add_object(DictionaryObject({
        NameObject("/Type"): NameObject("/Font"),
        NameObject("/Subtype"): NameObject("/Type1"),
        NameObject("/BaseFont"): NameObject("/Helvetica"),
    }))
    for lines in pages:
        page = writer.add_blank_page(width=612, height=792)
        page[NameObject("/Resources")] = DictionaryObject(
            {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font})}
        )
        stream = DecodedStreamObject()
        stream.set_data("".join(f"BT /F1 11 Tf 54 {y} Td ({text}) Tj ET\n" for y, text in lines).encode())
        page[NameObject("/Contents")] = writer._add_object(stream)

    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def seed_demo_procurement():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    add_missing_columns(engine)

    # The server can run this on every start, so never touch a database that is in use
    projects = db.query(ProcurementProject).all()
    if db.query(User).first() or any(p.name != OLD_SAMPLE for p in projects):
        print("[Procura Seed] The database already has data. Nothing was changed.")
        db.close()
        return
    for old_sample in projects:
        db.delete(old_sample)
    db.commit()

    print("[Procura Seed] Initializing enterprise demo scenario...")

    # 1. Create Sourcing Project
    project = ProcurementProject(
        id=uuid.uuid4(),
        name="CNC Machining Line for Brake Components",
        category="Machinery & Equipment",
        budget=18000000.0,
        currency="INR",
        deadline=datetime(2027, 3, 31).date(),
        description="Supply and installation of a CNC machining line for brake disc production.",
        evaluation_objective="Choose a certified, cost-effective machine supplier guaranteeing at least 98% uptime.",
        status="Under Review",
    )
    db.add(project)
    db.flush()

    # 2. Add Requirements Across Technical, Commercial, and Risk Dimensions
    req1 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="98% Machine Uptime Guarantee",
        category="Service Level Agreement",
        importance="Mandatory",
        description="Supplier must guarantee 98% monthly machine uptime with penalties for shortfall.",
        evaluation_field="sla",
        operator="gte",
        target_value="98",
    )
    req2 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="IATF 16949 Certification",
        category="Quality & Compliance",
        importance="Mandatory",
        description="Supplier must hold a valid IATF 16949 certificate.",
        evaluation_field="certification",
        operator="contains",
        target_value="IATF 16949",
    )
    req3 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Installation within 12 Months",
        category="Technical Delivery",
        importance="High",
        description="Supply, installation and commissioning must finish within 12 months.",
        evaluation_field="implementation_duration",
        operator="lte",
        target_value="12",
        target_unit="months",
    )
    req4 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="All-Inclusive Commercial Pricing Ceiling",
        category="Commercial Pricing",
        importance="Medium",
        description="Total cost of machines and installation must not exceed Rs 1,80,00,000.",
        evaluation_field="price",
        operator="lte",
        target_value="18000000",
    )
    db.add_all([req1, req2, req3, req4])
    db.flush()

    # 3. Add 3 Participating Suppliers
    v1 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Apex Machine Tools Pvt Ltd",
        contact_person="Elena Rostova",
        email="sales@apexmachines.example",
        proposal_status="Evaluated",
    )
    v2 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="NovaTech Automation Ltd",
        contact_person="Marcus Brody",
        email="sales@novatech.example",
        proposal_status="Evaluated",
    )
    v3 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Vanguard Precision Engineering",
        contact_person="Arthur Pendelton",
        email="sales@vanguard.example",
        proposal_status="Evaluated",
    )
    db.add_all([v1, v2, v3])
    db.flush()

    # 4. Generate and Stage PDF Proposal Files
    # Proposal 1: Apex (Meets all requirements, competitive price)
    pdf1_bytes = create_demo_pdf(
        "Apex",
        "Rs 1,45,00,000 all-inclusive",
        "98.5% monthly uptime",
        "IATF 16949 and ISO 9001",
        sla_page=2,
    )
    p1_id = uuid.uuid4()
    p1_checksum = PDFValidator.calculate_sha256(pdf1_bytes)
    p1_path = storage_service.save_file(pdf1_bytes, storage_key=f"{p1_id}.pdf")
    p1 = Proposal(
        id=p1_id,
        project_id=project.id,
        vendor_id=v1.id,
        original_filename="Apex_CNC_Line_Proposal.pdf",
        stored_filename=p1_path,
        file_size=len(pdf1_bytes),
        page_count=2,
        checksum_sha256=p1_checksum,
        processing_status="evaluated",
    )

    # Proposal 2: NovaTech (Lower price, but offers only 99.90% SLA -> Mandatory failure)
    pdf2_bytes = create_demo_pdf(
        "NovaTech",
        "Rs 1,15,00,000",
        "95% monthly uptime",
        "ISO 9001 only",
        sla_page=1,
    )
    p2_id = uuid.uuid4()
    p2_checksum = PDFValidator.calculate_sha256(pdf2_bytes)
    p2_path = storage_service.save_file(pdf2_bytes, storage_key=f"{p2_id}.pdf")
    p2 = Proposal(
        id=p2_id,
        project_id=project.id,
        vendor_id=v2.id,
        original_filename="NovaTech_CNC_Proposal.pdf",
        stored_filename=p2_path,
        file_size=len(pdf2_bytes),
        page_count=2,
        checksum_sha256=p2_checksum,
        processing_status="evaluated",
    )

    # Proposal 3: Vanguard (High compliance, higher pricing)
    pdf3_bytes = create_demo_pdf(
        "Vanguard",
        "Rs 1,72,00,000",
        "99% monthly uptime",
        "IATF 16949 and ISO 9001",
        sla_page=2,
    )
    p3_id = uuid.uuid4()
    p3_checksum = PDFValidator.calculate_sha256(pdf3_bytes)
    p3_path = storage_service.save_file(pdf3_bytes, storage_key=f"{p3_id}.pdf")
    p3 = Proposal(
        id=p3_id,
        project_id=project.id,
        vendor_id=v3.id,
        original_filename="Vanguard_CNC_Proposal.pdf",
        stored_filename=p3_path,
        file_size=len(pdf3_bytes),
        page_count=2,
        checksum_sha256=p3_checksum,
        processing_status="evaluated",
    )

    db.add_all([p1, p2, p3])
    db.flush()

    for proposal in (p1, p2, p3):
        proposal_files.keep_copy(db, proposal, Path(proposal.stored_filename).read_bytes())
        ProposalProcessingService.process_proposal_pipeline(db=db, proposal_id=proposal.id)
        proposal.processing_status = "evaluated"
    db.flush()

    # 5. Add Grounded Extraction Findings & Evidence Citations
    f1 = ProposalFinding(
        id=uuid.uuid4(),
        proposal_id=p1.id,
        requirement_id=req1.id,
        finding_type="sla",
        title="98.5% Machine Uptime Commitment",
        description="Apex commits to 98.5% monthly uptime for all supplied machines.",
        extracted_value="98.5%",
        confidence=0.98,
        status="accepted",
        reviewed_by="lead_procurement_officer",
        reviewed_at=datetime.now(timezone.utc),
        review_notes="Verified in the service schedule.",
    )
    db.add(f1)
    db.flush()

    ev1 = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=p1.id,
        finding_id=f1.id,
        page_number=2,
        quoted_text="The supplier commits to 98.5% monthly uptime for all supplied machines.",
        bounding_box={"x1": 54.0, "y1": 180.0, "x2": 520.0, "y2": 220.0},
        extraction_method="clause_extractor",
        confidence=0.98,
    )
    db.add(ev1)

    f2 = ProposalFinding(
        id=uuid.uuid4(),
        proposal_id=p2.id,
        requirement_id=req1.id,
        finding_type="sla",
        title="95% Uptime Limitation",
        description="NovaTech offers 95% uptime against the mandatory 98% requirement.",
        extracted_value="95%",
        confidence=0.95,
        status="accepted",
        reviewed_by="lead_procurement_officer",
        reviewed_at=datetime.now(timezone.utc),
        review_notes="Mandatory uptime gap confirmed.",
    )
    db.add(f2)
    db.flush()

    ev2 = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=p2.id,
        finding_id=f2.id,
        page_number=1,
        quoted_text="The supplier commits to 95% monthly uptime for all supplied machines.",
        bounding_box={"x1": 60.0, "y1": 240.0, "x2": 480.0, "y2": 275.0},
        extraction_method="clause_extractor",
        confidence=0.95,
    )
    db.add(ev2)

    # 6. Execute Deterministic Evaluation Engine
    db.commit()
    EvaluationService.run_project_evaluation(db=db, project_id=project.id)

    # 7. Record Canonical Audit Trail
    audit_events = [
        AuditEvent(
            event_type="procurement_created",
            actor_id="lead_procurement_officer",
            entity_type="project",
            entity_id=str(project.id),
            description="Initialized sourcing project 'CNC Machining Line for Brake Components'.",
        ),
        AuditEvent(
            event_type="requirement_created",
            actor_id="lead_procurement_officer",
            entity_type="requirement",
            entity_id=str(req1.id),
            description="Created mandatory criterion '98% Machine Uptime Guarantee'.",
        ),
        AuditEvent(
            event_type="proposal_uploaded",
            actor_id="supplier_portal",
            entity_type="proposal",
            entity_id=str(p1.id),
            description="Uploaded proposal document 'Apex_CNC_Line_Proposal.pdf'.",
        ),
        AuditEvent(
            event_type="proposal_processed",
            actor_id="ingestion_pipeline",
            entity_type="proposal",
            entity_id=str(p1.id),
            description="Completed deterministic layout extraction and clause segmentation.",
        ),
        AuditEvent(
            event_type="evaluation_generated",
            actor_id="evaluation_engine",
            entity_type="evaluation",
            entity_id=str(project.id),
            description="Generated multi-criteria scorecards and ranking matrix for 3 suppliers.",
        ),
        AuditEvent(
            event_type="evidence_reviewed",
            actor_id="lead_procurement_officer",
            entity_type="finding",
            entity_id=str(f1.id),
            description="Human reviewer verified 98.5% uptime finding on PDF canvas page 2.",
        ),
    ]
    for event in audit_events:
        AuditService.log_event(
            db, project.id, event.event_type, event.actor_id, event.entity_type,
            event.description, entity_id=event.entity_id,
        )

    print(f"[Procura Seed] Successfully seeded demo project: '{project.name}' (ID: {project.id})")
    print(f"[Procura Seed] 3 Suppliers staged with multi-criteria evaluations and verified evidence.")
    db.close()


if __name__ == "__main__":
    seed_demo_procurement()
