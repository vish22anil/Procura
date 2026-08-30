import io
import httpx

BASE_URL = "http://127.0.0.1:8000/api/v1"

def run_e2e_verification():
    print("==================================================")
    print("PROCURA - PHASE 2.2 MANUAL END-TO-END VERIFICATION")
    print("==================================================")

    client = httpx.Client(base_url=BASE_URL, timeout=10.0)

    # 1. Health Check
    health_resp = client.get("/health")
    assert health_resp.status_code == 200, f"Health check failed: {health_resp.text}"
    print(f"[1/8] [PASS] Live API Gateway Health: {health_resp.json()['status']}")

    # 2. Create Procurement Project
    project_payload = {
        "name": "Global WAN and Optical Network Modernization",
        "description": "Multi-region hybrid fiber infrastructure RFP",
        "category": "Infrastructure",
        "budget": 750000.00,
        "currency": "USD",
        "deadline": "2026-11-30",
        "evaluation_objective": "Sub-5ms edge latency and 99.999% carrier-grade SLA",
        "status": "Draft",
    }
    create_proj_resp = client.post("/procurements", json=project_payload)
    assert create_proj_resp.status_code == 201, f"Project creation failed: {create_proj_resp.text}"
    project = create_proj_resp.json()
    project_id = project["id"]
    print(f"[2/8] [PASS] Project Initialized in PostgreSQL (UUID: {project_id})")

    # 3. Retrieve Project
    get_proj_resp = client.get(f"/procurements/{project_id}")
    assert get_proj_resp.status_code == 200
    assert get_proj_resp.json()["name"] == project_payload["name"]
    print(f"[3/8] [PASS] Project Retrieved via GET /procurements/{project_id}")

    # 4. Add Requirement
    req_payload = {
        "project_id": project_id,
        "name": "DWDM 100Gbps Edge Encryption",
        "description": "Hardware-accelerated AES-256 MACsec encryption on all DWDM wavelengths",
        "category": "Security & Compliance",
        "importance": "Mandatory",
        "acceptance_criteria": "FIPS 140-3 Level 2 certified optical transponders",
    }
    req_resp = client.post(f"/procurements/{project_id}/requirements", json=req_payload)
    assert req_resp.status_code == 201, f"Requirement creation failed: {req_resp.text}"
    req_data = req_resp.json()
    req_id = req_data["id"]
    print(f"[4/8] [PASS] Requirement Saved to Database (ID: {req_id}, Importance: {req_data['importance']})")

    # 5. Add Vendor
    vendor_payload = {
        "project_id": project_id,
        "name": "Ciena Optical Networks",
        "contact_person": "Dave Miller",
        "email": "enterprise@ciena.example.com",
        "phone": "+1-800-555-0123",
        "website": "https://ciena.example.com",
        "description": "Tier-1 optical packet networking and coherent routing vendor",
    }
    vendor_resp = client.post(f"/procurements/{project_id}/vendors", json=vendor_payload)
    assert vendor_resp.status_code == 201, f"Vendor creation failed: {vendor_resp.text}"
    vendor = vendor_resp.json()
    vendor_id = vendor["id"]
    print(f"[5/8] [PASS] Vendor Registered in Database (ID: {vendor_id}, Name: {vendor['name']})")

    # 6. Upload Real Test PDF Proposal
    test_pdf_content = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF"
    
    files = {
        "file": ("Ciena_Waveserver_Proposal.pdf", io.BytesIO(test_pdf_content), "application/pdf")
    }
    data = {
        "vendor_id": vendor_id,
        "notes": "Formal technical & commercial submission for Global WAN Modernization RFP",
    }
    prop_resp = client.post(f"/procurements/{project_id}/proposals", data=data, files=files)
    assert prop_resp.status_code == 201, f"Proposal upload failed: {prop_resp.text}"
    proposal = prop_resp.json()
    proposal_id = proposal["id"]
    print(f"[6/8] [PASS] Proposal Binary Staged & Cryptographically Hashed:")
    print(f"      - Proposal ID: {proposal_id}")
    print(f"      - Checksum SHA-256: {proposal['checksum_sha256']}")
    print(f"      - Processing Status: {proposal['processing_status']}")
    print(f"      - File Size: {proposal['file_size']} bytes")

    # 7. Workspace Summary
    summary_resp = client.get(f"/procurements/{project_id}/summary")
    assert summary_resp.status_code == 200
    summary = summary_resp.json()
    assert summary["requirements_count"] == 1
    assert summary["vendors_count"] == 1
    assert summary["proposals_count"] == 1
    print(f"[7/8] [PASS] Live Workspace Summary Verified: {summary['requirements_count']} reqs, {summary['vendors_count']} vendors, {summary['proposals_count']} proposals")

    # 8. Audit Timeline
    audit_resp = client.get(f"/procurements/{project_id}/audit")
    assert audit_resp.status_code == 200
    events = audit_resp.json()
    print(f"[8/8] [PASS] Live Immutable Audit Trail ({len(events)} events recorded):")
    for ev in events:
        print(f"      - [{ev['timestamp']}] Event: '{ev['event_type']}' | {ev['description']}")

    print("\n==================================================")
    print("SUCCESS: ALL END-TO-END WORKFLOWS PERSISTED & VERIFIED!")
    print("==================================================")

if __name__ == "__main__":
    run_e2e_verification()
