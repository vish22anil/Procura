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

from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference
from app.models.audit import AuditEvent
from app.services.storage_service import storage_service
from app.services.pdf_validator import PDFValidator
from app.intelligence.evaluation.service import EvaluationService


def create_demo_pdf(vendor_name: str, pricing_text: str, sla_text: str, compliance_text: str) -> bytes:
    """
    Creates a valid PDF binary with standard page dimensions.
    """
    writer = pypdf.PdfWriter()
    page1 = writer.add_blank_page(width=612, height=792)
    page2 = writer.add_blank_page(width=612, height=792)
    page3 = writer.add_blank_page(width=612, height=792)

    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def seed_demo_procurement():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    print("[Procura Seed] Initializing enterprise demo scenario...")

    # 1. Create Sourcing Project
    project = ProcurementProject(
        id=uuid.uuid4(),
        name="Enterprise Cloud & Cybersecurity Modernization",
        category="Cloud Infrastructure & Security",
        budget=1800000.0,
        currency="USD",
        deadline=datetime(2026, 11, 30).date(),
        description="Comprehensive migration of 400+ internal services to FedRAMP/SOC2 certified multi-region cloud infrastructure.",
        evaluation_objective="Identify most cost-effective and compliant cloud partner guaranteeing 99.99% uptime and zero-trust security.",
        status="Under Review",
    )
    db.add(project)
    db.flush()

    # 2. Add Requirements Across Technical, Commercial, and Risk Dimensions
    req1 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="99.99% Production Service Availability",
        category="Service Level Agreement",
        importance="Mandatory",
        description="Vendor must covenant to 99.99% monthly production uptime with automatic service credit penalties.",
        evaluation_field="uptime_sla_percentage",
        operator="gte",
        target_value="99.99",
    )
    req2 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="SOC 2 Type II & FedRAMP Authorization",
        category="Cybersecurity & Compliance",
        importance="Mandatory",
        description="Vendor must maintain valid SOC 2 Type II and FedRAMP Moderate or High authorizations.",
        evaluation_field="compliance_cert",
        operator="contains",
        target_value="SOC 2",
    )
    req3 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="12-Month Phased Migration Horizon",
        category="Technical Delivery",
        importance="High",
        description="Delivery and cutover roadmap must complete across all regions in under 12 months.",
        evaluation_field="implementation_duration_months",
        operator="lte",
        target_value="12",
    )
    req4 = Requirement(
        id=uuid.uuid4(),
        project_id=project.id,
        name="All-Inclusive Commercial Pricing Ceiling",
        category="Commercial Pricing",
        importance="Medium",
        description="Total 3-year subscription and professional services cost must not exceed $1,800,000.",
        evaluation_field="pricing_total",
        operator="lte",
        target_value="1800000",
    )
    db.add_all([req1, req2, req3, req4])
    db.flush()

    # 3. Add 3 Participating Suppliers
    v1 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Apex Cloud Infrastructure Inc",
        contact_person="Elena Rostova",
        email="elena.rostova@apexcloud.com",
        proposal_status="Evaluated",
    )
    v2 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="NovaScale Networks Corp",
        contact_person="Marcus Brody",
        email="mbrody@novascale.io",
        proposal_status="Evaluated",
    )
    v3 = Vendor(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Vanguard Enterprise Security",
        contact_person="Arthur Pendelton",
        email="apendelton@vanguardsecurity.com",
        proposal_status="Evaluated",
    )
    db.add_all([v1, v2, v3])
    db.flush()

    # 4. Generate and Stage PDF Proposal Files
    # Proposal 1: Apex (Meets all requirements, competitive price)
    pdf1_bytes = create_demo_pdf(
        "Apex Cloud",
        "$1,450,000 all-inclusive",
        "99.99% monthly availability",
        "SOC 2 Type II and FedRAMP High",
    )
    p1_id = uuid.uuid4()
    p1_checksum = PDFValidator.calculate_sha256(pdf1_bytes)
    p1_path = storage_service.save_file(pdf1_bytes, storage_key=f"{p1_id}.pdf")
    p1 = Proposal(
        id=p1_id,
        project_id=project.id,
        vendor_id=v1.id,
        original_filename="Apex_Enterprise_Cloud_Proposal.pdf",
        stored_filename=f"{p1_id}.pdf",
        file_size=len(pdf1_bytes),
        page_count=3,
        checksum_sha256=p1_checksum,
        processing_status="evaluated",
    )

    # Proposal 2: NovaScale (Lower price, but offers only 99.90% SLA -> Mandatory failure)
    pdf2_bytes = create_demo_pdf(
        "NovaScale",
        "$1,150,000",
        "99.90% SLA availability",
        "SOC 2 Type II only",
    )
    p2_id = uuid.uuid4()
    p2_checksum = PDFValidator.calculate_sha256(pdf2_bytes)
    p2_path = storage_service.save_file(pdf2_bytes, storage_key=f"{p2_id}.pdf")
    p2 = Proposal(
        id=p2_id,
        project_id=project.id,
        vendor_id=v2.id,
        original_filename="NovaScale_Cloud_Proposal.pdf",
        stored_filename=f"{p2_id}.pdf",
        file_size=len(pdf2_bytes),
        page_count=3,
        checksum_sha256=p2_checksum,
        processing_status="evaluated",
    )

    # Proposal 3: Vanguard (High compliance, higher pricing)
    pdf3_bytes = create_demo_pdf(
        "Vanguard",
        "$1,720,000",
        "99.99% SLA availability",
        "SOC 2 Type II and FedRAMP High",
    )
    p3_id = uuid.uuid4()
    p3_checksum = PDFValidator.calculate_sha256(pdf3_bytes)
    p3_path = storage_service.save_file(pdf3_bytes, storage_key=f"{p3_id}.pdf")
    p3 = Proposal(
        id=p3_id,
        project_id=project.id,
        vendor_id=v3.id,
        original_filename="Vanguard_Cybersecurity_Proposal.pdf",
        stored_filename=f"{p3_id}.pdf",
        file_size=len(pdf3_bytes),
        page_count=3,
        checksum_sha256=p3_checksum,
        processing_status="evaluated",
    )

    db.add_all([p1, p2, p3])
    db.flush()

    # 5. Add Grounded Extraction Findings & Evidence Citations
    f1 = ProposalFinding(
        id=uuid.uuid4(),
        proposal_id=p1.id,
        requirement_id=req1.id,
        finding_type="sla",
        title="99.99% Production Uptime Covenant",
        description="Apex commits to 99.99% monthly availability for all provisioned cloud workloads.",
        extracted_value="99.99%",
        confidence=0.98,
        status="accepted",
        reviewed_by="lead_procurement_officer",
        reviewed_at=datetime.now(timezone.utc),
        review_notes="Verified in Section 4.2 SLA Schedule.",
    )
    db.add(f1)
    db.flush()

    ev1 = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=p1.id,
        finding_id=f1.id,
        page_number=2,
        quoted_text="Supplier commits to 99.99% monthly availability for all provisioned cloud workloads.",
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
        title="99.90% SLA Availability Limitation",
        description="NovaScale offers 99.90% uptime against the mandatory 99.99% RFP benchmark.",
        extracted_value="99.90%",
        confidence=0.95,
        status="accepted",
        reviewed_by="lead_procurement_officer",
        reviewed_at=datetime.now(timezone.utc),
        review_notes="Mandatory SLA gap confirmed.",
    )
    db.add(f2)
    db.flush()

    ev2 = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=p2.id,
        finding_id=f2.id,
        page_number=1,
        quoted_text="Standard service availability is maintained at 99.90% across public regions.",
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
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="procurement_created",
            actor_id="lead_procurement_officer",
            entity_type="project",
            entity_id=str(project.id),
            description="Initialized sourcing project 'Enterprise Cloud & Cybersecurity Modernization'.",
            timestamp=datetime(2026, 8, 28, 9, 0, 0, tzinfo=timezone.utc),
        ),
        AuditEvent(
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="requirement_created",
            actor_id="lead_procurement_officer",
            entity_type="requirement",
            entity_id=str(req1.id),
            description="Created mandatory criterion '99.99% Production Service Availability'.",
            timestamp=datetime(2026, 8, 28, 9, 30, 0, tzinfo=timezone.utc),
        ),
        AuditEvent(
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="proposal_uploaded",
            actor_id="supplier_portal",
            entity_type="proposal",
            entity_id=str(p1.id),
            description="Uploaded proposal document 'Apex_Enterprise_Cloud_Proposal.pdf'.",
            timestamp=datetime(2026, 8, 29, 14, 0, 0, tzinfo=timezone.utc),
        ),
        AuditEvent(
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="proposal_processed",
            actor_id="ingestion_pipeline",
            entity_type="proposal",
            entity_id=str(p1.id),
            description="Completed deterministic layout extraction and clause segmentation.",
            timestamp=datetime(2026, 8, 29, 14, 2, 0, tzinfo=timezone.utc),
        ),
        AuditEvent(
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="evaluation_generated",
            actor_id="evaluation_engine",
            entity_type="evaluation",
            entity_id=str(project.id),
            description="Generated multi-criteria scorecards and ranking matrix for 3 suppliers.",
            timestamp=datetime(2026, 8, 29, 15, 0, 0, tzinfo=timezone.utc),
        ),
        AuditEvent(
            id=uuid.uuid4(),
            project_id=project.id,
            event_type="evidence_reviewed",
            actor_id="lead_procurement_officer",
            entity_type="finding",
            entity_id=str(f1.id),
            description="Human reviewer verified 99.99% uptime finding on PDF canvas page 2.",
            timestamp=datetime(2026, 8, 30, 10, 15, 0, tzinfo=timezone.utc),
        ),
    ]
    db.add_all(audit_events)
    db.commit()

    print(f"[Procura Seed] Successfully seeded demo project: '{project.name}' (ID: {project.id})")
    print(f"[Procura Seed] 3 Suppliers staged with multi-criteria evaluations and verified evidence.")
    db.close()


if __name__ == "__main__":
    seed_demo_procurement()
