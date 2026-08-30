import uuid
import pytest
from app.models.fact import ProcurementFact
from app.models.clause import Clause
from app.intelligence.evaluation.models import (
    MatchStatus,
    RiskSeverity,
    RequirementMatchResult,
)
from app.intelligence.evaluation.risk_engine import RiskEngine


def test_mandatory_failure_and_unknown_risk_rules():
    project_id = uuid.uuid4()
    vendor_id = uuid.uuid4()
    proposal_id = uuid.uuid4()

    matches = [
        # Mandatory requirement failed -> RISK-MANDATORY-001 (CRITICAL)
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Enterprise SLA >= 99.99%",
            requirement_category="SLA",
            importance="Mandatory",
            proposal_id=proposal_id,
            vendor_id=vendor_id,
            status=MatchStatus.DOES_NOT_MEET,
            score=0.0,
            reason="Extracted SLA of 99.5% does not meet 99.99%",
        ),
        # Mandatory requirement unknown -> RISK-MANDATORY-002 (HIGH)
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="ISO 27001 Certification",
            requirement_category="Compliance",
            importance="Mandatory",
            proposal_id=proposal_id,
            vendor_id=vendor_id,
            status=MatchStatus.UNKNOWN,
            score=0.0,
            reason="No ISO certification found",
        ),
    ]

    risks = RiskEngine.analyze_risks(
        project_id=project_id,
        vendor_id=vendor_id,
        proposal_id=proposal_id,
        requirement_matches=matches,
        facts=[],
        clauses=[],
    )

    assert len(risks) == 2
    crit_risk = next(r for r in risks if r.rule_id == "RISK-MANDATORY-001")
    assert crit_risk.severity == RiskSeverity.CRITICAL

    high_risk = next(r for r in risks if r.rule_id == "RISK-MANDATORY-002")
    assert high_risk.severity == RiskSeverity.HIGH


def test_commercial_and_contractual_risk_rules():
    project_id = uuid.uuid4()
    vendor_id = uuid.uuid4()
    proposal_id = uuid.uuid4()

    facts = [
        # High upfront payment (60% advance) -> RISK-PAYMENT-001
        ProcurementFact(
            id=uuid.uuid4(),
            proposal_id=proposal_id,
            fact_type="payment_percentage",
            normalized_value={"percentage": 60, "trigger": "upfront"},
            raw_value="60% upfront upon signing",
            rule_id="RULE-PAYMENT-001",
        ),
        # Long termination notice (90 days) -> RISK-TERMINATION-001
        ProcurementFact(
            id=uuid.uuid4(),
            proposal_id=proposal_id,
            fact_type="termination_notice",
            normalized_value={"notice_days": 90},
            raw_value="90 days written notice",
            rule_id="RULE-TERMINATION-001",
        ),
        # Auto-renewal clause -> RISK-RENEWAL-001
        ProcurementFact(
            id=uuid.uuid4(),
            proposal_id=proposal_id,
            fact_type="renewal_period",
            normalized_value={"auto_renewal": True},
            raw_value="automatically renews for successive 1-year terms",
            rule_id="RULE-RENEWAL-001",
        ),
        # Short warranty (6 months) -> RISK-WARRANTY-001
        ProcurementFact(
            id=uuid.uuid4(),
            proposal_id=proposal_id,
            fact_type="warranty_duration",
            normalized_value={"normalized_months": 6},
            raw_value="6 months warranty",
            rule_id="RULE-WARRANTY-001",
        ),
    ]

    risks = RiskEngine.analyze_risks(
        project_id=project_id,
        vendor_id=vendor_id,
        proposal_id=proposal_id,
        requirement_matches=[],
        facts=facts,
        clauses=[],
    )

    rule_ids = {r.rule_id for r in risks}
    assert "RISK-PAYMENT-001" in rule_ids
    assert "RISK-TERMINATION-001" in rule_ids
    assert "RISK-RENEWAL-001" in rule_ids
    assert "RISK-WARRANTY-001" in rule_ids
