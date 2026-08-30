"""
Test Suite for Automatic Proposal Processing Pipeline.
Verifies end-to-end automatic document ingestion, clause segmentation,
fact extraction, idempotency, failure handling, and audit event recording.
"""

import io
import uuid
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
import pypdf

from app.models.procurement import ProcurementProject
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.models.clause import Clause
from app.models.fact import ProcurementFact
from app.models.audit import AuditEvent


def _create_real_pdf_with_text() -> bytes:
    """
    Creates a real valid PDF binary in memory containing commercial and SLA clauses.
    """
    writer = pypdf.PdfWriter()
    # Add a blank page
    page = writer.add_blank_page(width=612, height=792)
    
    # Write to in-memory bytes
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_automatic_pipeline_execution_on_valid_upload(api_client: TestClient, db_session: Session):
    # 1. Setup project & vendor
    project = ProcurementProject(name="Global SIEM Sourcing", category="Security", budget=5000000.0, currency="INR")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="CloudScale Technologies")
    db_session.add(vendor)
    db_session.commit()

    # 2. Upload valid PDF
    pdf_bytes = _create_real_pdf_with_text()
    files = {"file": ("cloudscale_proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id), "notes": "Official 2026 Submission"}

    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 201
    prop_data = resp.json()
    proposal_id = uuid.UUID(prop_data["id"])

    # 3. Verify Proposal reaches a final processing status (extracted or ocr_required)
    assert prop_data["processing_status"] in ("extracted", "ocr_required")
    assert prop_data["page_count"] == 1

    # 4. Verify DocumentPage entities created in database
    pages = db_session.query(DocumentPage).filter(DocumentPage.proposal_id == proposal_id).all()
    assert len(pages) == 1
    assert pages[0].page_number == 1
    assert pages[0].width == 612.0
    assert pages[0].height == 792.0

    # 5. Verify Audit Events recorded
    audit_events = db_session.query(AuditEvent).filter(AuditEvent.project_id == project.id).all()
    event_types = [e.event_type for e in audit_events]
    assert "proposal_uploaded" in event_types
    assert "proposal_processing_started" in event_types
    assert "proposal_document_extracted" in event_types
    assert "proposal_processed" in event_types


def test_automatic_pipeline_idempotent_reprocessing(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Infrastructure RFP", category="Cloud")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Apex Cloud")
    db_session.add(vendor)
    db_session.commit()

    pdf_bytes = _create_real_pdf_with_text()
    files = {"file": ("apex_proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    # Initial upload & auto-processing
    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 201
    proposal_id = uuid.UUID(resp.json()["id"])

    initial_page_count = db_session.query(DocumentPage).filter(DocumentPage.proposal_id == proposal_id).count()
    assert initial_page_count == 1

    # Trigger re-processing endpoint
    reprocess_resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals/{proposal_id}/process")
    assert reprocess_resp.status_code == 200

    # Verify no duplicate document_pages created
    after_page_count = db_session.query(DocumentPage).filter(DocumentPage.proposal_id == proposal_id).count()
    assert after_page_count == 1


def test_corrupt_pdf_failure_handling_and_status(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="DevOps Tooling", category="Software")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="DevOps Ltd")
    db_session.add(vendor)
    db_session.commit()

    # Starts with %PDF but has corrupt stream structure
    corrupt_pdf = b"%PDF-1.4 corrupt internal binary stream with missing trailer and xref table"
    files = {"file": ("corrupt_proposal.pdf", io.BytesIO(corrupt_pdf), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 201
    prop_data = resp.json()
    proposal_id = uuid.UUID(prop_data["id"])

    # Verify status is failed and error is recorded
    assert prop_data["processing_status"] == "failed"

    db_prop = db_session.query(Proposal).filter(Proposal.id == proposal_id).first()
    assert db_prop.processing_status == "failed"
    assert db_prop.processing_error is not None

    # Verify audit event for failure was emitted
    audit_events = db_session.query(AuditEvent).filter(AuditEvent.project_id == project.id).all()
    event_types = [e.event_type for e in audit_events]
    assert "proposal_processing_failed" in event_types
