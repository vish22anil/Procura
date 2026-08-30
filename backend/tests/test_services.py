from decimal import Decimal
from sqlalchemy.orm import Session

from app.schemas.procurement import ProcurementCreate
from app.schemas.requirement import RequirementCreate
from app.schemas.vendor import VendorCreate
from app.schemas.proposal import ProposalCreate
from app.schemas.review import ReviewActionCreate
from app.schemas.clarification import ClarificationRequestCreate
from app.services.project_service import ProjectService
from app.services.requirement_service import RequirementService
from app.services.vendor_service import VendorService
from app.services.proposal_service import ProposalService
from app.services.review_service import ReviewService
from app.services.audit_service import AuditService
from app.models.finding import ProposalFinding


def test_project_and_requirement_service_flow(db_session: Session):
    # 1. Create project via ProjectService
    proj_in = ProcurementCreate(
        name="Global Telecom Network Upgrade",
        category="Telecommunications",
        budget=Decimal("1200000.00"),
        currency="USD",
        status="Draft",
    )
    project = ProjectService.create_project(db=db_session, project_in=proj_in, actor_id="procurement_lead_1")
    assert project.id is not None
    assert project.name == "Global Telecom Network Upgrade"

    # Verify audit event logged
    events = AuditService.get_events_for_project(db=db_session, project_id=project.id)
    assert len(events) == 1
    assert events[0].event_type == "procurement_created"
    assert events[0].actor_id == "procurement_lead_1"

    # 2. Create requirement via RequirementService
    req_in = RequirementCreate(
        project_id=project.id,
        name="99.999% Core Network Availability",
        importance="Mandatory",
        acceptance_criteria="Documented SLA penalty covenants for downtime exceeding 5.26 minutes/year",
    )
    req = RequirementService.create_requirement(db=db_session, requirement_in=req_in, actor_id="network_engineer_1")
    assert req.id is not None
    assert req.importance == "Mandatory"

    # Verify requirement audit event
    events = AuditService.get_events_for_project(db=db_session, project_id=project.id)
    assert len(events) == 2
    event_types = [e.event_type for e in events]
    assert "requirement_created" in event_types


def test_proposal_and_review_service_lifecycle(db_session: Session):
    # Setup project & vendor
    project = ProjectService.create_project(
        db=db_session,
        project_in=ProcurementCreate(name="Storage RFP", category="Hardware"),
    )
    vendor = VendorService.create_vendor(
        db=db_session,
        vendor_in=VendorCreate(project_id=project.id, name="PureStorage Inc", email="sales@purestorage.com"),
    )
    assert vendor.proposal_status == "No proposal"

    # Register proposal
    proposal = ProposalService.register_proposal(
        db=db_session,
        proposal_in=ProposalCreate(
            project_id=project.id,
            vendor_id=vendor.id,
            original_filename="purestorage_proposal.pdf",
            stored_filename="purestorage_proposal.pdf",
            file_size=4096000,
            checksum_sha256="c" * 64,
        ),
        actor_id="vendor_uploader",
    )
    assert proposal.processing_status == "uploaded"

    # Verify vendor status auto-updated to 'submitted'
    db_session.refresh(vendor)
    assert vendor.proposal_status == "submitted"

    # Create finding
    finding = ProposalFinding(
        proposal_id=proposal.id,
        title="5-Year Warranty Included",
        description="Proposal includes 5-year 24/7 on-site hardware warranty.",
        status="pending",
    )
    db_session.add(finding)
    db_session.commit()

    # Record review action
    action = ReviewService.record_review_action(
        db=db_session,
        action_in=ReviewActionCreate(
            finding_id=finding.id,
            proposal_id=proposal.id,
            reviewer="lead_procurement_officer",
            action="accept",
            comment="Terms align with RFP Section 4.3 requirements.",
        ),
    )
    assert action.action == "accept"

    db_session.refresh(finding)
    assert finding.status == "accepted"
    assert finding.reviewed_by == "lead_procurement_officer"


def test_clarification_request_dispatch(db_session: Session):
    project = ProjectService.create_project(
        db=db_session,
        project_in=ProcurementCreate(name="Security Audit", category="Services"),
    )
    vendor = VendorService.create_vendor(
        db=db_session,
        vendor_in=VendorCreate(project_id=project.id, name="SecOps LLC"),
    )
    proposal = ProposalService.register_proposal(
        db=db_session,
        proposal_in=ProposalCreate(
            project_id=project.id,
            vendor_id=vendor.id,
            original_filename="secops_rfp.pdf",
            stored_filename="secops_rfp.pdf",
            file_size=1024,
            checksum_sha256="d" * 64,
        ),
    )

    clarification = ReviewService.create_clarification_request(
        db=db_session,
        clarification_in=ClarificationRequestCreate(
            project_id=project.id,
            proposal_id=proposal.id,
            vendor_id=vendor.id,
            subject="Clarification on Pen Testing Scope",
            message="Please confirm if API penetration testing includes mobile endpoints.",
            created_by="officer_bob",
        ),
    )
    assert clarification.id is not None
    assert clarification.status == "draft"

    events = AuditService.get_events_for_project(db=db_session, project_id=project.id)
    event_descriptions = [e.description for e in events]
    assert any("Clarification on Pen Testing Scope" in d for d in event_descriptions)
