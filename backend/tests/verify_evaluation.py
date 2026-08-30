"""
CLI Verification Tool for Procura Requirement Matching & Multi-Vendor Evaluation Engine.
Simulates deterministic evaluation across 3 vendors and 6 requirements using real pipeline logic.
"""

import sys
import uuid
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.fact import ProcurementFact
from app.models.clause import Clause
from app.intelligence.evaluation.matcher import RequirementMatcher
from app.intelligence.evaluation.risk_engine import RiskEngine
from app.intelligence.evaluation.scoring import ScoringEngine


def run_cli_verification():
    print("PROCURA VENDOR EVALUATION")
    print("=========================\n")

    proj_id = uuid.uuid4()
    project = ProcurementProject(
        id=proj_id,
        name="Global Cloud & Security Sourcing RFP",
        category="Security",
        budget=5000000.0,
        currency="INR",
    )

    # 6 Requirements
    r1_sla = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="Production Availability SLA",
        description="Uptime must be at least 99.9% monthly",
        category="SLA",
        importance="Mandatory",
    )
    r2_price = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="Annual Subscription Budget",
        description="Annual cost below INR 50 lakh",
        category="Commercial",
        importance="Important",
    )
    r3_impl = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="Deployment Timeline",
        description="Implementation must be within 60 days",
        category="Technical",
        importance="Important",
    )
    r4_supp = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="24x7 Support Coverage",
        description="24x7 support required with SLA response",
        category="Technical",
        importance="High",
    )
    r5_term = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="Contract Duration",
        description="Contract duration >= 36 months",
        category="Commercial",
        importance="Important",
    )
    r6_warr = Requirement(
        id=uuid.uuid4(),
        project_id=proj_id,
        name="Warranty Coverage",
        description="Warranty duration >= 12 months",
        category="Commercial",
        importance="Medium",
    )
    requirements = [r1_sla, r2_price, r3_impl, r4_supp, r5_term, r6_warr]

    # Vendor A: CloudScale Systems
    v_a = Vendor(id=uuid.uuid4(), project_id=proj_id, name="CloudScale Systems")
    prop_a = Proposal(id=uuid.uuid4(), project_id=proj_id, vendor_id=v_a.id, original_filename="cloudscale.pdf")
    facts_a = [
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="sla", normalized_value={"value": 99.95, "unit": "%"}, raw_value="99.95% availability"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="price", normalized_value={"amount": 2400000.0, "currency": "INR", "frequency": "annual"}, raw_value="INR 24,00,000 per annum", currency="INR"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="implementation_duration", normalized_value={"normalized_days": 45}, raw_value="45 days deployment"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="support_hours", normalized_value={"coverage": "24x7"}, raw_value="24x7 support"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="contract_duration", normalized_value={"normalized_months": 36}, raw_value="3 years contract"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_a.id, fact_type="warranty_duration", normalized_value={"normalized_months": 36}, raw_value="3 years warranty"),
    ]

    # Vendor B: InfraSecure Corp (Fails Mandatory SLA: 99.8%)
    v_b = Vendor(id=uuid.uuid4(), project_id=proj_id, name="InfraSecure Corp")
    prop_b = Proposal(id=uuid.uuid4(), project_id=proj_id, vendor_id=v_b.id, original_filename="infrasecure.pdf")
    facts_b = [
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="sla", normalized_value={"value": 99.80, "unit": "%"}, raw_value="99.80% availability"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="price", normalized_value={"amount": 1800000.0, "currency": "INR", "frequency": "annual"}, raw_value="INR 18,00,000 per annum", currency="INR"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="implementation_duration", normalized_value={"normalized_days": 30}, raw_value="30 days deployment"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="support_hours", normalized_value={"coverage": "8x5"}, raw_value="8x5 support"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="contract_duration", normalized_value={"normalized_months": 36}, raw_value="36 months contract"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_b.id, fact_type="warranty_duration", normalized_value={"normalized_months": 12}, raw_value="12 months warranty"),
    ]

    # Vendor C: Apex Solutions (Currency Mismatch: Quotes in USD)
    v_c = Vendor(id=uuid.uuid4(), project_id=proj_id, name="Apex Solutions")
    prop_c = Proposal(id=uuid.uuid4(), project_id=proj_id, vendor_id=v_c.id, original_filename="apex.pdf")
    facts_c = [
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_c.id, fact_type="sla", normalized_value={"value": 99.90, "unit": "%"}, raw_value="99.90% availability"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_c.id, fact_type="price", normalized_value={"amount": 65000.0, "currency": "USD", "frequency": "annual"}, raw_value="$65,000 per annum", currency="USD"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_c.id, fact_type="implementation_duration", normalized_value={"normalized_days": 50}, raw_value="50 days deployment"),
        ProcurementFact(id=uuid.uuid4(), proposal_id=prop_c.id, fact_type="support_hours", normalized_value={"coverage": "24x7"}, raw_value="24x7 support"),
    ]

    vendors_data = [
        (v_a, prop_a, facts_a),
        (v_b, prop_b, facts_b),
        (v_c, prop_c, facts_c),
    ]

    scorecards = []
    for vendor, proposal, facts in vendors_data:
        matches = [RequirementMatcher.evaluate_requirement(r, proposal.id, vendor.id, facts) for r in requirements]
        risks = RiskEngine.analyze_risks(proj_id, vendor.id, proposal.id, matches, facts, [])
        card = ScoringEngine.calculate_vendor_scorecard(proj_id, vendor.id, vendor.name, proposal.id, matches, risks)
        scorecards.append(card)

    ranked_vendors = ScoringEngine.rank_vendors(scorecards)

    # 1. Requirement Coverage
    print("Requirement Coverage")
    for v in ranked_vendors:
        print(f"  {v.vendor_name}: {v.coverage_percentage:.1f}% ({len([m for m in v.requirement_matches if m.status.value != 'unknown'])}/{len(requirements)} requirements evaluated)")
    print()

    # 2. Commercial Breakdown
    print("COMMERCIAL")
    for v in ranked_vendors:
        comm = v.dimension_scores.get("commercial", {})
        print(f"  {v.vendor_name}: Score {comm.get('score', 0):.1f}/100 (Coverage: {comm.get('coverage_percentage', 0):.1f}%)")
    print()

    # 3. Technical Breakdown
    print("TECHNICAL")
    for v in ranked_vendors:
        tech = v.dimension_scores.get("technical", {})
        print(f"  {v.vendor_name}: Score {tech.get('score', 0):.1f}/100 (Coverage: {tech.get('coverage_percentage', 0):.1f}%)")
    print()

    # 4. Risk Breakdown
    print("RISK")
    for v in ranked_vendors:
        print(f"  {v.vendor_name}: Score {v.risk_score:.1f}/100 ({v.risk_count} risks identified)")
        for r in v.risk_findings:
            print(f"    - [{r.severity.value.upper()}] {r.rule_id}: {r.title}")
    print()

    # 5. Mandatory Failures
    print("MANDATORY FAILURES")
    for v in ranked_vendors:
        if v.mandatory_failures > 0:
            print(f"  {v.vendor_name}: {v.mandatory_failures} CRITICAL FAILURE(S) -> Disqualified")
        else:
            print(f"  {v.vendor_name}: 0 mandatory failures")
    print()

    # 6. Ranking Eligibility
    print("RANKING ELIGIBILITY")
    for v in ranked_vendors:
        status_str = "ELIGIBLE" if v.ranking_eligible else f"INELIGIBLE ({v.decision_recommendation})"
        print(f"  {v.vendor_name}: {status_str}")
    print()

    # 7. Final Deterministic Comparison
    print("FINAL DETERMINISTIC COMPARISON")
    for v in ranked_vendors:
        rank_str = f"#{v.rank}" if v.rank else "Unranked"
        print(f"  {rank_str} {v.vendor_name} | Overall Score: {v.overall_score:.1f}/100 | Recommendation: {v.decision_recommendation}")

    print("\nEvaluation completed successfully without generative AI.")
    print("=========================")


if __name__ == "__main__":
    run_cli_verification()
