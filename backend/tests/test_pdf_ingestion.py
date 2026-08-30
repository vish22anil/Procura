import io
import uuid
import pytest
from pathlib import Path
from pypdf import PdfWriter
from sqlalchemy.orm import Session

from app.models.procurement import ProcurementProject
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.models.audit import AuditEvent
from app.intelligence.document.pdf_parser import PDFParser
from app.intelligence.document.ingestion import DocumentIngestor
from app.intelligence.document.service import DocumentIngestionService
from app.intelligence.document.exceptions import (
    EmptyPDFError,
    MalformedPDFError,
    CorruptPDFError,
    PasswordProtectedPDFError,
)


def _generate_synthetic_pdf(pages: int = 2, title: str = "Test Title", author: str = "Test Author") -> bytes:
    """Helper to generate in-memory synthetic PDF with metadata."""
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=612, height=792)
    writer.add_metadata({
        "/Title": title,
        "/Author": author,
        "/Producer": "pypdf-generator",
    })
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_valid_pdf_metadata_and_pages():
    pdf_bytes = _generate_synthetic_pdf(pages=3, title="Enterprise RFP Response", author="Acme Corp")
    doc = PDFParser.parse(pdf_bytes, filename="acme_rfp.pdf")

    assert doc.filename == "acme_rfp.pdf"
    assert doc.page_count == 3
    assert len(doc.pages) == 3
    assert len(doc.sha256_checksum) == 64
    assert doc.metadata.title == "Enterprise RFP Response"
    assert doc.metadata.author == "Acme Corp"
    assert doc.metadata.producer == "pypdf-generator"
    assert doc.file_size_bytes == len(pdf_bytes)
    assert doc.pages[0].width == 612.0
    assert doc.pages[0].height == 792.0


def test_empty_pdf_rejection():
    with pytest.raises(EmptyPDFError):
        PDFParser.parse(b"", filename="empty.pdf")


def test_malformed_non_pdf_rejection():
    with pytest.raises(MalformedPDFError):
        PDFParser.parse(b"This is a raw text file masquerading as a PDF", filename="fake.pdf")


def test_corrupt_pdf_stream_rejection():
    with pytest.raises((CorruptPDFError, MalformedPDFError)):
        PDFParser.parse(b"%PDF-1.4\nCorrupt trailer and broken stream offset xref 999", filename="corrupt.pdf")


def test_scanned_or_blank_page_status_flagging():
    # A blank page PDF has no digital text streams, so it should flag ocr_required
    pdf_bytes = _generate_synthetic_pdf(pages=2)
    doc = PDFParser.parse(pdf_bytes, filename="scanned_contract.pdf")

    assert doc.page_count == 2
    assert doc.pages_ocr_required_count == 2
    assert doc.status == "ocr_required"
    assert doc.has_scanned_pages is True


def test_document_ingestion_service_db_persistence(db_session: Session, tmp_path: Path):
    # 1. Setup DB entities
    project = ProcurementProject(
        name="Data Center Sourcing",
        category="Infrastructure",
        status="Draft",
    )
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(
        project_id=project.id,
        name="Equinix Data Centers",
    )
    db_session.add(vendor)
    db_session.flush()

    # 2. Write synthetic PDF to temp storage
    test_pdf_bytes = _generate_synthetic_pdf(pages=2, title="Equinix Tier 4 Proposal", author="Equinix Sales")
    storage_file = tmp_path / "equinix_proposal.pdf"
    storage_file.write_bytes(test_pdf_bytes)

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="equinix_proposal.pdf",
        stored_filename=str(storage_file),
        file_size=len(test_pdf_bytes),
        checksum_sha256="a" * 64,
        processing_status="uploaded",
    )
    db_session.add(proposal)
    db_session.commit()

    # 3. Execute Document Ingestion Service
    doc = DocumentIngestionService.process_proposal_document(db=db_session, proposal_id=proposal.id)

    # 4. Verify Proposal updates
    db_session.refresh(proposal)
    assert proposal.page_count == 2
    assert proposal.processing_status in ("extracted", "ocr_required")
    assert proposal.processing_started_at is not None
    assert proposal.processing_completed_at is not None
    assert proposal.extraction_method == "pypdf+pdfplumber"
    assert proposal.document_metadata["title"] == "Equinix Tier 4 Proposal"

    # 5. Verify DocumentPage entities persisted in DB
    pages = db_session.query(DocumentPage).filter(DocumentPage.proposal_id == proposal.id).order_by(DocumentPage.page_number).all()
    assert len(pages) == 2
    assert pages[0].page_number == 1
    assert pages[1].page_number == 2
    assert pages[0].width == 612.0
    assert pages[0].height == 792.0

    # 6. Verify Audit Events Logged
    audit_events = db_session.query(AuditEvent).filter(AuditEvent.project_id == project.id).all()
    event_types = [e.event_type for e in audit_events]
    assert "proposal_processing_started" in event_types
    assert "proposal_document_extracted" in event_types


def test_document_ingestion_service_failure_handling(db_session: Session, tmp_path: Path):
    project = ProcurementProject(name="Failed Ingestion RFP", category="Hardware")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Faulty Vendor")
    db_session.add(vendor)
    db_session.flush()

    # Create corrupt file
    corrupt_file = tmp_path / "broken.pdf"
    corrupt_file.write_bytes(b"%PDF-1.4 completely unparseable junk")

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="broken.pdf",
        stored_filename=str(corrupt_file),
        file_size=35,
        checksum_sha256="b" * 64,
        processing_status="uploaded",
    )
    db_session.add(proposal)
    db_session.commit()

    # Process and expect failure
    with pytest.raises(Exception):
        DocumentIngestionService.process_proposal_document(db=db_session, proposal_id=proposal.id)

    db_session.refresh(proposal)
    assert proposal.processing_status == "failed"
    assert proposal.processing_error is not None

    # Check failure audit event
    failed_event = db_session.query(AuditEvent).filter(
        AuditEvent.project_id == project.id,
        AuditEvent.event_type == "proposal_processing_failed"
    ).first()
    assert failed_event is not None
