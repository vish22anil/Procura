import io
import uuid
from decimal import Decimal
from fastapi.testclient import TestClient


def test_procurement_api_lifecycle(api_client: TestClient):
    # 1. Create project
    payload = {
        "name": "Cloud Infrastructure Refresh 2026",
        "description": "Multi-region hybrid cloud procurement",
        "category": "Cloud & Hosting",
        "budget": "500000.00",
        "currency": "USD",
        "deadline": "2026-12-31",
        "evaluation_objective": "ISO 27001 compliance and 99.99% uptime",
        "status": "Draft",
    }
    create_res = api_client.post("/api/v1/procurements", json=payload)
    assert create_res.status_code == 201
    created_data = create_res.json()
    project_id = created_data["id"]
    assert created_data["name"] == "Cloud Infrastructure Refresh 2026"
    assert created_data["budget"] == "500000.00"

    # 2. List projects
    list_res = api_client.get("/api/v1/procurements")
    assert list_res.status_code == 200
    projects = list_res.json()
    assert any(p["id"] == project_id for p in projects)

    # 3. Retrieve single project
    get_res = api_client.get(f"/api/v1/procurements/{project_id}")
    assert get_res.status_code == 200
    assert get_res.json()["category"] == "Cloud & Hosting"

    # 4. Patch project
    patch_res = api_client.patch(
        f"/api/v1/procurements/{project_id}",
        json={"status": "Active", "description": "Updated scope"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "Active"
    assert patch_res.json()["description"] == "Updated scope"

    # 5. Workspace summary
    summary_res = api_client.get(f"/api/v1/procurements/{project_id}/summary")
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert summary["requirements_count"] == 0
    assert summary["vendors_count"] == 0
    assert summary["proposals_count"] == 0

    # 6. Delete project
    del_res = api_client.delete(f"/api/v1/procurements/{project_id}")
    assert del_res.status_code == 204

    # 7. Confirm 404 after deletion
    get_404 = api_client.get(f"/api/v1/procurements/{project_id}")
    assert get_404.status_code == 404


def test_requirements_api_crud(api_client: TestClient):
    # Setup project
    p_res = api_client.post(
        "/api/v1/procurements",
        json={"name": "Cybersecurity Audit", "category": "Security"},
    )
    project_id = p_res.json()["id"]

    # 1. Create requirement
    req_payload = {
        "project_id": project_id,
        "name": "SOC2 Type II Attestation",
        "description": "Annual SOC2 Type II audit report within last 12 months",
        "category": "Compliance",
        "importance": "Mandatory",
        "acceptance_criteria": "Clean unqualified auditor opinion",
    }
    req_res = api_client.post(f"/api/v1/procurements/{project_id}/requirements", json=req_payload)
    assert req_res.status_code == 201
    req_data = req_res.json()
    req_id = req_data["id"]
    assert req_data["name"] == "SOC2 Type II Attestation"
    assert req_data["importance"] == "Mandatory"

    # 2. List requirements
    reqs_res = api_client.get(f"/api/v1/procurements/{project_id}/requirements")
    assert reqs_res.status_code == 200
    assert len(reqs_res.json()) == 1

    # 3. Update requirement
    update_res = api_client.patch(
        f"/api/v1/procurements/{project_id}/requirements/{req_id}",
        json={"importance": "High"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["importance"] == "High"

    # 4. Delete requirement
    del_res = api_client.delete(f"/api/v1/procurements/{project_id}/requirements/{req_id}")
    assert del_res.status_code == 204


def test_vendors_api_crud(api_client: TestClient):
    p_res = api_client.post(
        "/api/v1/procurements",
        json={"name": "ERP Selection", "category": "Software"},
    )
    project_id = p_res.json()["id"]

    # 1. Register vendor
    vendor_payload = {
        "project_id": project_id,
        "name": "Oracle ERP Services",
        "contact_person": "Jane Doe",
        "email": "jane@oracle-partner.com",
        "phone": "+1-555-0199",
        "website": "https://oracle-partner.com",
    }
    v_res = api_client.post(f"/api/v1/procurements/{project_id}/vendors", json=vendor_payload)
    assert v_res.status_code == 201
    vendor_id = v_res.json()["id"]
    assert v_res.json()["name"] == "Oracle ERP Services"

    # 2. List vendors
    list_res = api_client.get(f"/api/v1/procurements/{project_id}/vendors")
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # 3. Get vendor
    get_res = api_client.get(f"/api/v1/procurements/{project_id}/vendors/{vendor_id}")
    assert get_res.status_code == 200
    assert get_res.json()["proposal_status"] == "No proposal"


def test_proposal_upload_and_pdf_validation(api_client: TestClient):
    # Setup project & vendor
    p_res = api_client.post(
        "/api/v1/procurements",
        json={"name": "Networking Gear", "category": "Hardware"},
    )
    project_id = p_res.json()["id"]

    v_res = api_client.post(
        f"/api/v1/procurements/{project_id}/vendors",
        json={"project_id": project_id, "name": "Cisco Systems"},
    )
    vendor_id = v_res.json()["id"]

    # 1. Upload non-PDF -> Should reject (422)
    fake_txt = io.BytesIO(b"Hello world plain text")
    res_txt = api_client.post(
        f"/api/v1/procurements/{project_id}/proposals",
        data={"vendor_id": vendor_id},
        files={"file": ("proposal.txt", fake_txt, "text/plain")},
    )
    assert res_txt.status_code == 422

    # 2. Upload valid PDF with %PDF header
    valid_pdf = io.BytesIO(b"%PDF-1.5 \n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF")
    res_pdf = api_client.post(
        f"/api/v1/procurements/{project_id}/proposals",
        data={"vendor_id": vendor_id, "notes": "Official response to Section 2"},
        files={"file": ("cisco_response.pdf", valid_pdf, "application/pdf")},
    )
    assert res_pdf.status_code == 201
    prop_data = res_pdf.json()
    assert prop_data["original_filename"] == "cisco_response.pdf"
    assert prop_data["processing_status"] in ("uploaded", "extracted", "ocr_required", "failed")
    assert len(prop_data["checksum_sha256"]) == 64

    proposal_id = prop_data["id"]

    # 3. Retrieve proposal detail
    get_prop = api_client.get(f"/api/v1/proposals/{proposal_id}")
    assert get_prop.status_code == 200
    assert get_prop.json()["notes"] == "Official response to Section 2"

    # 4. Check audit events generated
    audit_res = api_client.get(f"/api/v1/procurements/{project_id}/audit")
    assert audit_res.status_code == 200
    events = audit_res.json()
    event_types = [e["event_type"] for e in events]
    assert "procurement_created" in event_types
    assert "vendor_created" in event_types
    assert "proposal_uploaded" in event_types


def test_clarification_and_review_action_endpoints(api_client: TestClient):
    # Setup
    p_res = api_client.post("/api/v1/procurements", json={"name": "SIEM RFP", "category": "Security"})
    project_id = p_res.json()["id"]

    v_res = api_client.post(f"/api/v1/procurements/{project_id}/vendors", json={"project_id": project_id, "name": "Splunk"})
    vendor_id = v_res.json()["id"]

    valid_pdf = io.BytesIO(b"%PDF-1.4 sample proposal body")
    prop_res = api_client.post(
        f"/api/v1/procurements/{project_id}/proposals",
        data={"vendor_id": vendor_id},
        files={"file": ("splunk_rfp.pdf", valid_pdf, "application/pdf")},
    )
    proposal_id = prop_res.json()["id"]

    # Post Clarification
    clar_res = api_client.post(
        f"/api/v1/proposals/{proposal_id}/clarifications",
        json={
            "project_id": project_id,
            "proposal_id": proposal_id,
            "vendor_id": vendor_id,
            "subject": "Storage Scaling Limit Clarification",
            "message": "Does daily ingest quota allow burst up to 150% without penalty?",
            "created_by": "lead_officer",
        },
    )
    assert clar_res.status_code == 201
    assert clar_res.json()["subject"] == "Storage Scaling Limit Clarification"
    assert clar_res.json()["status"] == "draft"
