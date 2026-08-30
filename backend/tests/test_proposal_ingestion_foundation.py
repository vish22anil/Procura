import io
import os
import uuid
import hashlib
import pytest
from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.procurement import ProcurementProject
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.services.storage_service import storage_service


def _create_minimal_pdf_bytes(title: str = "Test Proposal") -> bytes:
    """Helper to generate minimal valid PDF binary with %PDF header."""
    return (
        b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\n"
        b"xref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n"
        b"trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF"
    )


def test_valid_pdf_upload_and_metadata_persistence(api_client: TestClient, db_session: Session):
    # 1. Create project and vendor
    project = ProcurementProject(name="Cloud SIEM Modernization", category="IT")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="CloudScale Technologies")
    db_session.add(vendor)
    db_session.commit()

    # 2. Upload valid PDF
    pdf_bytes = _create_minimal_pdf_bytes("CloudScale Proposal")
    expected_sha256 = hashlib.sha256(pdf_bytes).hexdigest()

    files = {"file": ("CloudScale_SIEM_Proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id), "notes": "Official proposal submission"}

    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 201
    prop_data = resp.json()

    assert prop_data["original_filename"] == "CloudScale_SIEM_Proposal.pdf"
    assert prop_data["file_size"] == len(pdf_bytes)
    assert prop_data["checksum_sha256"] == expected_sha256
    assert prop_data["processing_status"] in ("uploaded", "extracted", "ocr_required", "failed")
    assert prop_data["project_id"] == str(project.id)
    assert prop_data["vendor_id"] == str(vendor.id)

    # 3. Verify file stored on disk
    proposal_id = prop_data["id"]
    db_proposal = db_session.query(Proposal).filter(Proposal.id == uuid.UUID(proposal_id)).first()
    assert db_proposal is not None
    assert os.path.exists(db_proposal.stored_filename)


def test_non_pdf_upload_rejection(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Hardware Sourcing", category="Hardware")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Hardware Co")
    db_session.add(vendor)
    db_session.commit()

    # Non-PDF file (.docx / .txt)
    files = {"file": ("proposal.txt", io.BytesIO(b"Plain text proposal"), "text/plain")}
    data = {"vendor_id": str(vendor.id)}

    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 422
    assert "Only PDF documents" in resp.json()["detail"]


def test_empty_or_corrupt_pdf_rejection(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Storage Sourcing", category="Infrastructure")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Storage Corp")
    db_session.add(vendor)
    db_session.commit()

    # Empty 0-byte file
    files_empty = {"file": ("empty.pdf", io.BytesIO(b""), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}
    resp_empty = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files_empty)
    assert resp_empty.status_code == 422
    assert "empty" in resp_empty.json()["detail"].lower()

    # Corrupt non-PDF header
    files_corrupt = {"file": ("corrupt.pdf", io.BytesIO(b"Not a real PDF stream"), "application/pdf")}
    resp_corrupt = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files_corrupt)
    assert resp_corrupt.status_code == 422
    assert "signature verification" in resp_corrupt.json()["detail"].lower()


def test_oversized_file_rejection(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Telecom Sourcing", category="Telecom")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Telecom Corp")
    db_session.add(vendor)
    db_session.commit()

    # Create dummy 26MB binary
    oversized_bytes = b"%PDF-1.7 " + (b"0" * (26 * 1024 * 1024))
    files = {"file": ("large_proposal.pdf", io.BytesIO(oversized_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert resp.status_code == 413
    assert "exceeds maximum allowed size" in resp.json()["detail"]


def test_cross_project_vendor_isolation(api_client: TestClient, db_session: Session):
    # Project A with Vendor A
    proj_a = ProcurementProject(name="Project A", category="IT")
    db_session.add(proj_a)
    db_session.flush()
    vendor_a = Vendor(project_id=proj_a.id, name="Vendor A")
    db_session.add(vendor_a)

    # Project B with Vendor B
    proj_b = ProcurementProject(name="Project B", category="IT")
    db_session.add(proj_b)
    db_session.flush()
    vendor_b = Vendor(project_id=proj_b.id, name="Vendor B")
    db_session.add(vendor_b)
    db_session.commit()

    # Try uploading proposal to Project A using Vendor B (should be rejected)
    pdf_bytes = _create_minimal_pdf_bytes()
    files = {"file": ("vendor_b_prop.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor_b.id)}

    resp = api_client.post(f"/api/v1/procurements/{proj_a.id}/proposals", data=data, files=files)
    assert resp.status_code == 400
    assert "not registered under project" in resp.json()["detail"]


def test_proposal_registry_and_detail_endpoints(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Registry RFP", category="Software")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Reg Vendor")
    db_session.add(vendor)
    db_session.flush()

    pdf_bytes = _create_minimal_pdf_bytes()
    files = {"file": ("reg_prop.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    upload_resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert upload_resp.status_code == 201
    prop_id = upload_resp.json()["id"]

    # 1. List proposals for project
    list_resp = api_client.get(f"/api/v1/procurements/{project.id}/proposals")
    assert list_resp.status_code == 200
    props = list_resp.json()
    assert len(props) == 1
    assert props[0]["id"] == prop_id

    # 2. Get proposal detail for project
    detail_resp = api_client.get(f"/api/v1/procurements/{project.id}/proposals/{prop_id}")
    assert detail_resp.status_code == 200
    assert detail_resp.json()["id"] == prop_id


def test_document_download_and_safe_deletion(api_client: TestClient, db_session: Session):
    project = ProcurementProject(name="Download RFP", category="Software")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="Download Vendor")
    db_session.add(vendor)
    db_session.flush()

    pdf_bytes = _create_minimal_pdf_bytes()
    files = {"file": ("download_test.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    upload_resp = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert upload_resp.status_code == 201
    prop_id = upload_resp.json()["id"]

    # 1. Download document stream
    doc_resp = api_client.get(f"/api/v1/procurements/{project.id}/proposals/{prop_id}/document")
    assert doc_resp.status_code == 200
    assert doc_resp.headers["content-type"] == "application/pdf"
    assert doc_resp.content == pdf_bytes

    # 2. Cross-project document access rejected (404)
    fake_proj_id = uuid.uuid4()
    cross_resp = api_client.get(f"/api/v1/procurements/{fake_proj_id}/proposals/{prop_id}/document")
    assert cross_resp.status_code == 404

    # 3. Delete proposal and verify file removal
    db_prop = db_session.query(Proposal).filter(Proposal.id == uuid.UUID(prop_id)).first()
    stored_path = db_prop.stored_filename
    assert os.path.exists(stored_path)

    del_resp = api_client.delete(f"/api/v1/procurements/{project.id}/proposals/{prop_id}")
    assert del_resp.status_code == 204

    # Verify deleted from DB and disk
    assert db_session.query(Proposal).filter(Proposal.id == uuid.UUID(prop_id)).first() is None
    assert not os.path.exists(stored_path)
