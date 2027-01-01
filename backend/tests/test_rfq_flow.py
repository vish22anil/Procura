from datetime import date, timedelta

import pytest

from app.api.deps import require_officer
from app.core.config import settings
from app.models.audit import AuditEvent
from app.models.rfq import Quotation

SIGNATURE = "data:image/png;base64,iVBORw0KGgo="
OFFICER = {"name": "Asha Rao", "company": "Test Motors", "email": "asha@example.com", "password": "test-pass-123"}


@pytest.fixture
def officer(api_client):
    """Client that goes through real login instead of the test override."""
    api_client.app.dependency_overrides.pop(require_officer)
    token = api_client.post("/api/v1/auth/setup", json=OFFICER).json()["token"]
    api_client.headers["Authorization"] = f"Bearer {token}"
    return api_client


def rfq_payload(**changes):
    return {
        "title": "Steel sheets", "category": "Raw Materials", "delivery_location": "Pune plant",
        "quote_deadline": str(date.today() + timedelta(days=5)),
        "required_by": str(date.today() + timedelta(days=30)),
        "certifications": ["IATF 16949"],
        "items": [{"description": "CR steel sheet", "quantity": 100, "unit": "kg"}],
        "suppliers": [
            {"name": "Alpha Metals", "email": "a@alpha.example"},
            {"name": "Beta Steel", "email": "b@beta.example"},
        ],
        **changes,
    }


def quote(price, **changes):
    return {
        "unit_prices": [price], "gst_percent": 18, "delivery_days": 10, "payment_days": 30,
        "warranty_months": 12, "certifications": ["IATF 16949"], "signer_name": "Ravi",
        "signer_title": "Sales Head", "signature": SIGNATURE, "accept_nda": True, "accept_declaration": True,
        **changes,
    }


def test_login_is_required_and_setup_runs_once(api_client):
    api_client.app.dependency_overrides.pop(require_officer)
    for path in ("/api/v1/rfqs", "/api/v1/procurements", "/api/v1/tasks"):
        assert api_client.get(path).status_code == 401
    assert api_client.post("/api/v1/auth/setup", json=OFFICER).status_code == 201
    assert api_client.post("/api/v1/auth/setup", json=OFFICER).status_code == 403
    bad = {"email": OFFICER["email"], "password": "nope"}
    assert api_client.post("/api/v1/auth/login", json=bad).status_code == 401
    good = {"email": OFFICER["email"], "password": OFFICER["password"]}
    assert api_client.post("/api/v1/auth/login", json=good).status_code == 200
    forged = {"Authorization": "Bearer abc.def"}
    assert api_client.get("/api/v1/rfqs", headers=forged).status_code == 401


def test_rfq_to_purchase_order(officer, db_session):
    created = officer.post("/api/v1/rfqs", json=rfq_payload())
    assert created.status_code == 201, created.text
    rfq = created.json()
    alpha, beta = (rfq["links"][e] for e in ("a@alpha.example", "b@beta.example"))

    # A supplier sees their own enquiry and nothing about competitors
    view = officer.get(f"/api/v1/portal/{alpha}").json()
    assert view["supplier_name"] == "Alpha Metals" and "Beta" not in str(view)
    assert officer.get("/api/v1/portal/wrong-token").status_code == 404

    signed = officer.post(f"/api/v1/portal/{alpha}/quotation", json=quote(50))
    assert signed.status_code == 201
    assert signed.json()["quotation"]["total"] == 5900.0
    assert officer.post(f"/api/v1/portal/{alpha}/quotation", json=quote(40)).status_code == 409
    officer.post(f"/api/v1/portal/{beta}/quotation", json=quote(45, warranty_months=6, certifications=[]))

    detail = officer.get(f"/api/v1/rfqs/{rfq['id']}").json()
    first, second = detail["suppliers"]
    assert second["quotation"]["is_lowest"] and not first["quotation"]["is_lowest"]
    assert first["quotation"]["flags"] == [] and len(second["quotation"]["flags"]) == 2
    assert first["quotation"]["unchanged"]
    assert officer.get("/api/v1/tasks").json()[0]["kind"] == "approve"

    body = {"supplier_id": first["id"], "justification": "Meets certification and warranty"}
    ordered = officer.post(f"/api/v1/rfqs/{rfq['id']}/approve", json=body)
    assert ordered.json()["purchase_order"]["approved_by"] == OFFICER["email"]
    assert officer.post(f"/api/v1/rfqs/{rfq['id']}/approve", json=body).status_code == 409
    assert officer.get("/api/v1/tasks").json() == []

    verify = f"/api/v1/procurements/{rfq['project_id']}/audit/verify"
    assert officer.get(verify).json()["intact"]
    event = db_session.query(AuditEvent).filter(AuditEvent.sequence == 2).one()
    event.description = "edited later"
    db_session.commit()
    assert officer.get(verify).json() == {"intact": False, "checked": 1, "broken_at": 2}


def test_changed_quotation_cannot_be_approved(officer, db_session):
    rfq = officer.post("/api/v1/rfqs", json=rfq_payload()).json()
    officer.post(f"/api/v1/portal/{rfq['links']['a@alpha.example']}/quotation", json=quote(50))
    stored = db_session.query(Quotation).one()
    stored.content = {**stored.content, "total": 1.0}
    db_session.commit()

    detail = officer.get(f"/api/v1/rfqs/{rfq['id']}").json()
    assert detail["suppliers"][0]["quotation"]["unchanged"] is False
    body = {"supplier_id": detail["suppliers"][0]["id"], "justification": "Looks fine"}
    assert officer.post(f"/api/v1/rfqs/{rfq['id']}/approve", json=body).status_code == 409


def test_invalid_input_and_renewed_link(officer):
    past = rfq_payload(quote_deadline=str(date.today() - timedelta(days=1)))
    assert officer.post("/api/v1/rfqs", json=past).status_code == 422
    rfq = officer.post("/api/v1/rfqs", json=rfq_payload()).json()
    old = rfq["links"]["a@alpha.example"]
    for bad in (quote(0), quote(5, accept_nda=False), quote(5, signature="x")):
        assert officer.post(f"/api/v1/portal/{old}/quotation", json=bad).status_code == 422
    supplier = rfq["suppliers"][0]["id"]
    new = officer.post(f"/api/v1/rfqs/{rfq['id']}/suppliers/{supplier}/link").json()["token"]
    assert officer.get(f"/api/v1/portal/{old}").status_code == 404
    assert officer.get(f"/api/v1/portal/{new}").status_code == 200


def test_scoring_settings_are_saved(officer):
    weights = {"technical_weight": 30, "commercial_weight": 60, "risk_weight": 10, "min_coverage": 40}
    assert officer.put("/api/v1/settings/scoring", json=weights).status_code == 200
    assert officer.get("/api/v1/settings/scoring").json() == weights
    wrong = {**weights, "risk_weight": 50}
    assert officer.put("/api/v1/settings/scoring", json=wrong).status_code == 422


def test_certification_is_read_from_proposal_text(db_session):
    from app.intelligence.document.clauses.patterns import FACT_RULES_CERTIFICATION

    pattern = FACT_RULES_CERTIFICATION[0][1]
    found = [m.group("name") for m in pattern.finditer("We hold IATF 16949 and ISO 9001, not ISO 27001.")]
    assert found == ["IATF 16949", "ISO 9001"]


def test_demo_seed_style_text_targets_do_not_crash(api_client):
    project = api_client.post("/api/v1/procurements", json={"name": "Lathe", "category": "Machine Parts"}).json()
    for field, target in (("price", "18,00,000"), ("implementation_duration", "12"), ("sla", "not a number")):
        api_client.post(f"/api/v1/procurements/{project['id']}/requirements", json={
            "project_id": project["id"], "name": field, "importance": "High",
            "evaluation_field": field, "operator": "lte", "target_value": target,
        })
    vendor = api_client.post(f"/api/v1/procurements/{project['id']}/vendors",
                             json={"project_id": project["id"], "name": "Acme"}).json()
    import io
    import pypdf
    writer, buffer = pypdf.PdfWriter(), io.BytesIO()
    writer.add_blank_page(width=612, height=792)
    writer.write(buffer)
    upload = api_client.post(
        f"/api/v1/procurements/{project['id']}/proposals",
        data={"vendor_id": vendor["id"]}, files={"file": ("a.pdf", buffer.getvalue(), "application/pdf")},
    )
    assert upload.status_code == 201, upload.text
    assert api_client.get(f"/api/v1/procurements/{project['id']}/evaluation/comparison").status_code == 200


def test_setup_needs_code_when_configured(api_client, monkeypatch):
    client = api_client
    monkeypatch.setattr(settings, "SETUP_CODE", "open-sesame")
    data = {"name": "Ravi", "company": "Acme", "email": "r@acme.in", "password": "longpassword"}
    assert client.post("/api/v1/auth/setup", json=data).status_code == 403
    assert client.post("/api/v1/auth/setup", json={**data, "setup_code": "open-sesame"}).status_code == 201


def test_public_server_refuses_setup_without_a_code(api_client, monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "SETUP_CODE", "")
    assert api_client.get("/api/v1/auth/status").json()["needs_code"] is True
    assert api_client.post("/api/v1/auth/setup", json=OFFICER).status_code == 403


@pytest.mark.parametrize("origin, allowed", [("https://procura-cyan.vercel.app", True), ("https://someone-else.example", False)])
def test_only_our_website_can_call_the_server(api_client, origin, allowed):
    response = api_client.options(
        "/api/v1/auth/login", headers={"Origin": origin, "Access-Control-Request-Method": "POST"}
    )
    assert (response.headers.get("access-control-allow-origin") == origin) is allowed
