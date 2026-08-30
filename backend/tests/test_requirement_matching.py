import uuid
import pytest
from app.models.requirement import Requirement
from app.models.fact import ProcurementFact
from app.intelligence.evaluation.models import MatchStatus
from app.intelligence.evaluation.matcher import RequirementMatcher


def test_sla_requirement_matching_meets_and_fails():
    req_meets = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="Production Availability SLA",
        description="Uptime must be at least 99.9% monthly.",
        category="SLA",
        importance="Mandatory",
    )
    req_fails = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="High Availability SLA",
        description="Uptime must be at least 99.99% monthly.",
        category="SLA",
        importance="Mandatory",
    )

    prop_id = uuid.uuid4()
    vendor_id = uuid.uuid4()

    fact_sla = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="sla",
        normalized_value={"metric": "availability", "value": 99.95, "unit": "%"},
        raw_value="99.95% monthly availability",
        unit="%",
        confidence=0.95,
        rule_id="RULE-SLA-001",
        evidence_reference={"page_number": 2, "quoted_text": "99.95% monthly availability"},
    )

    # 1. 99.95% vs >= 99.9% -> MEETS
    res1 = RequirementMatcher.evaluate_requirement(req_meets, prop_id, vendor_id, [fact_sla])
    assert res1.status == MatchStatus.MEETS
    assert res1.score == 1.0
    assert "satisfies" in res1.reason.lower()
    assert res1.source_fact_id == fact_sla.id

    # 2. 99.95% vs >= 99.99% -> DOES_NOT_MEET
    res2 = RequirementMatcher.evaluate_requirement(req_fails, prop_id, vendor_id, [fact_sla])
    assert res2.status == MatchStatus.DOES_NOT_MEET
    assert res2.score == 0.0
    assert "fails" in res2.reason.lower()


def test_implementation_duration_matching():
    req = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="Deployment Timeline",
        description="Implementation must be completed within 60 days.",
        category="Technical",
        importance="Important",
    )

    prop_id = uuid.uuid4()
    vendor_id = uuid.uuid4()

    fact_fast = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="implementation_duration",
        normalized_value={"normalized_days": 45, "duration_value": 45, "duration_unit": "days"},
        raw_value="45 days deployment",
        unit="days",
        confidence=0.90,
        rule_id="RULE-IMPL-001",
    )
    fact_slow = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="implementation_duration",
        normalized_value={"normalized_days": 90, "duration_value": 90, "duration_unit": "days"},
        raw_value="90 days deployment",
        unit="days",
        confidence=0.90,
        rule_id="RULE-IMPL-001",
    )

    res_fast = RequirementMatcher.evaluate_requirement(req, prop_id, vendor_id, [fact_fast])
    assert res_fast.status == MatchStatus.MEETS
    assert res_fast.score == 1.0

    res_slow = RequirementMatcher.evaluate_requirement(req, prop_id, vendor_id, [fact_slow])
    assert res_slow.status == MatchStatus.DOES_NOT_MEET
    assert res_slow.score == 0.0


def test_pricing_budget_and_currency_mismatch():
    req_inr = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="Annual Budget Ceiling",
        description="Annual cost below INR 50 lakh",
        category="Commercial",
        importance="Mandatory",
    )

    prop_id = uuid.uuid4()
    vendor_id = uuid.uuid4()

    # Fact in INR (24 Lakhs) -> MEETS
    fact_inr = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="price",
        normalized_value={"amount": 2400000.0, "currency": "INR", "frequency": "annual"},
        raw_value="INR 24,00,000 per annum",
        currency="INR",
        confidence=0.95,
        rule_id="RULE-PRICE-001",
    )
    res_inr = RequirementMatcher.evaluate_requirement(req_inr, prop_id, vendor_id, [fact_inr])
    assert res_inr.status == MatchStatus.MEETS
    assert res_inr.score == 1.0

    # Fact in USD ($95,000) vs requirement in INR -> Currency Mismatch => UNKNOWN (no synthetic FX)
    fact_usd = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="price",
        normalized_value={"amount": 95000.0, "currency": "USD", "frequency": "annual"},
        raw_value="$95,000 per annum",
        currency="USD",
        confidence=0.95,
        rule_id="RULE-PRICE-001",
    )
    res_mismatch = RequirementMatcher.evaluate_requirement(req_inr, prop_id, vendor_id, [fact_usd])
    assert res_mismatch.status == MatchStatus.UNKNOWN
    assert "Currency mismatch" in res_mismatch.reason


def test_missing_facts_and_partial_support_matching():
    req_support = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="24x7 Support Coverage",
        description="24x7 support required with dedicated TAM",
        category="Technical",
        importance="High",
    )
    req_missing = Requirement(
        id=uuid.uuid4(),
        project_id=uuid.uuid4(),
        name="SOC 2 Type II Certification",
        description="Must provide valid SOC 2 Type II report",
        category="Compliance",
        importance="Mandatory",
    )

    prop_id = uuid.uuid4()
    vendor_id = uuid.uuid4()

    # Support fact is 8x5 -> PARTIALLY_MEETS
    fact_8x5 = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_id,
        fact_type="support_hours",
        normalized_value={"coverage": "8x5"},
        raw_value="8x5 business-hours support",
        confidence=0.90,
        rule_id="RULE-SUPPORT-001",
    )

    res_supp = RequirementMatcher.evaluate_requirement(req_support, prop_id, vendor_id, [fact_8x5])
    assert res_supp.status == MatchStatus.PARTIALLY_MEETS
    assert res_supp.score == 0.5

    # Missing evidence -> UNKNOWN
    res_miss = RequirementMatcher.evaluate_requirement(req_missing, prop_id, vendor_id, [fact_8x5], clauses=[])
    assert res_miss.status == MatchStatus.UNKNOWN
    assert res_miss.score == 0.0
    assert "no explicit mention" in res_miss.reason.lower()
