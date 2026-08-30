import uuid
from datetime import date, datetime
from decimal import Decimal
import pytest
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference
from app.models.review import ReviewAction
from app.models.clarification import ClarificationRequest
from app.models.audit import AuditEvent


def test_procurement_project_creation_and_attributes(db_session: Session):
    project = ProcurementProject(
        name="Enterprise Cloud Migration 2026",
        description="Multi-cloud hosting and migration services RFP",
        category="Cloud & Infrastructure",
        budget=Decimal("450000.50"),
        currency="USD",
        deadline=date(2026, 12, 31),
        evaluation_objective="Identify ISO 27001 certified cloud vendor with 99.99% SLA",
        status="Active",
    )
    db_session.add(project)
    db_session.commit()
    db_session.refresh(project)

    assert isinstance(project.id, uuid.UUID)
    assert project.name == "Enterprise Cloud Migration 2026"
    assert project.budget == Decimal("450000.50")
    assert project.currency == "USD"
    assert project.created_at is not None
    assert project.updated_at is not None
    assert project.status == "Active"


def test_requirement_foreign_key_and_cascade(db_session: Session):
    project = ProcurementProject(
        name="CRM Modernization",
        category="Software",
        status="Draft",
    )
    db_session.add(project)
    db_session.commit()

    req = Requirement(
        project_id=project.id,
        name="SOC2 Type II Compliance",
        description="Vendor must furnish valid SOC2 Type II audit report",
        importance="Mandatory",
    )
    db_session.add(req)
    db_session.commit()
    db_session.refresh(project)

    assert len(project.requirements) == 1
    assert project.requirements[0].name == "SOC2 Type II Compliance"

    # Delete project and verify cascading delete
    db_session.delete(project)
    db_session.commit()

    remaining_reqs = db_session.query(Requirement).filter(Requirement.id == req.id).first()
    assert remaining_reqs is None


def test_vendor_and_proposal_association(db_session: Session):
    project = ProcurementProject(
        name="Security Sourcing",
        category="Cybersecurity",
    )
    db_session.add(project)
    db_session.commit()

    vendor = Vendor(
        project_id=project.id,
        name="CyberShield Solutions",
        email="rfp@cybershield.com",
        proposal_status="No proposal",
    )
    db_session.add(vendor)
    db_session.commit()

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="cybershield_technical_proposal.pdf",
        stored_filename="proposals/2026/cybershield_tech.pdf",
        mime_type="application/pdf",
        file_size=10485760,  # 10 MB
        checksum_sha256="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        processing_status="uploaded",
    )
    db_session.add(proposal)
    db_session.commit()

    db_session.refresh(vendor)
    assert len(vendor.proposals) == 1
    assert vendor.proposals[0].checksum_sha256 == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"


def test_finding_and_evidence_grounding_coordinates(db_session: Session):
    project = ProcurementProject(name="ERP Project", category="ERP")
    db_session.add(project)
    db_session.commit()

    vendor = Vendor(project_id=project.id, name="Acme ERP Corp")
    db_session.add(vendor)
    db_session.commit()

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="acme_erp.pdf",
        stored_filename="acme_erp.pdf",
        file_size=5000000,
        checksum_sha256="a" * 64,
    )
    db_session.add(proposal)
    db_session.commit()

    req = Requirement(project_id=project.id, name="Implementation Timeline", importance="Mandatory")
    db_session.add(req)
    db_session.commit()

    finding = ProposalFinding(
        proposal_id=proposal.id,
        requirement_id=req.id,
        finding_type="compliance",
        title="Implementation Duration Exceeds RFP Guideline",
        description="Vendor proposal commits to 120-day delivery versus requested 90-day threshold.",
        extracted_value="Delivery schedule: 120 calendar days from kick-off.",
        confidence=0.96,
        status="pending",
    )
    db_session.add(finding)
    db_session.commit()

    evidence = EvidenceReference(
        proposal_id=proposal.id,
        finding_id=finding.id,
        page_number=7,
        quoted_text="Phase 3 rollout completes at month 4 (day 120).",
        bounding_box={"x1": 15.2, "y1": 42.0, "x2": 85.0, "y2": 58.5},
        extraction_method="clause_extractor",
        confidence=0.96,
    )
    db_session.add(evidence)
    db_session.commit()

    db_session.refresh(finding)
    assert len(finding.evidence_references) == 1
    assert finding.evidence_references[0].page_number == 7
    assert finding.evidence_references[0].bounding_box["x1"] == 15.2


def test_immutable_review_action_log(db_session: Session):
    project = ProcurementProject(name="AI Search", category="AI")
    db_session.add(project)
    db_session.commit()

    vendor = Vendor(project_id=project.id, name="Vector Corp")
    db_session.add(vendor)
    db_session.commit()

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="vector_rfp.pdf",
        stored_filename="vector_rfp.pdf",
        file_size=2048,
        checksum_sha256="b" * 64,
    )
    db_session.add(proposal)
    db_session.commit()

    finding = ProposalFinding(
        proposal_id=proposal.id,
        title="SOC2 Certified Hosting",
        description="Vendor provided valid SOC2 certificate.",
        status="pending",
    )
    db_session.add(finding)
    db_session.commit()

    # Officer performs review
    action1 = ReviewAction(
        finding_id=finding.id,
        proposal_id=proposal.id,
        reviewer="officer_alice",
        action="accept",
        comment="Certificate verified against AICPA database.",
    )
    db_session.add(action1)
    finding.status = "accepted"
    db_session.commit()

    db_session.refresh(finding)
    assert len(finding.review_actions) == 1
    assert finding.review_actions[0].action == "accept"
    assert finding.review_actions[0].reviewer == "officer_alice"
