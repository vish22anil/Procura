import uuid
import pytest
from app.intelligence.evaluation.models import (
    MatchStatus,
    RiskSeverity,
    RequirementMatchResult,
    RiskFindingModel,
)
from app.intelligence.evaluation.scoring import ScoringEngine


def test_weighted_scoring_and_coverage_isolation():
    proj_id = uuid.uuid4()
    vendor_id = uuid.uuid4()
    prop_id = uuid.uuid4()

    # 3 Requirements:
    # 1. Mandatory (weight 4): MEETS (score 1.0)
    # 2. High (weight 3): MEETS (score 1.0)
    # 3. Medium (weight 2): UNKNOWN (score 0.0, but excluded from score calculation)
    # Total weight = 4 + 3 + 2 = 9. Evaluated weight = 4 + 3 = 7. Coverage = 7/9 = 77.78%
    matches = [
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req 1",
            requirement_category="Technical",
            importance="Mandatory",
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.MEETS,
            score=1.0,
            reason="Meets",
        ),
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req 2",
            requirement_category="Commercial",
            importance="High",
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.MEETS,
            score=1.0,
            reason="Meets",
        ),
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req 3",
            requirement_category="Technical",
            importance="Medium",
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.UNKNOWN,
            score=0.0,
            reason="No data",
        ),
    ]

    scorecard = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=vendor_id,
        vendor_name="Vendor Alpha",
        proposal_id=prop_id,
        matches=matches,
        risks=[],
    )

    assert scorecard.coverage_percentage == 77.78
    assert scorecard.technical_score == 100.0  # Req 1 evaluated (100%), Req 3 excluded
    assert scorecard.commercial_score == 100.0  # Req 2 evaluated (100%)
    assert scorecard.overall_score == 100.0
    assert scorecard.ranking_eligible is True
    assert scorecard.mandatory_failures == 0
    assert scorecard.unknown_count == 1


def test_mandatory_failure_and_low_coverage_ineligibility():
    proj_id = uuid.uuid4()
    vendor_id = uuid.uuid4()
    prop_id = uuid.uuid4()

    # Scenario A: Mandatory failure -> Ineligible
    matches_fail = [
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req Mandatory",
            requirement_category="Technical",
            importance="Mandatory",
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.DOES_NOT_MEET,
            score=0.0,
            reason="Fails mandatory",
        ),
    ]
    card_fail = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=vendor_id,
        vendor_name="Vendor Beta",
        proposal_id=prop_id,
        matches=matches_fail,
        risks=[],
    )
    assert card_fail.ranking_eligible is False
    assert card_fail.decision_recommendation == "disqualified"
    assert card_fail.mandatory_failures == 1

    # Scenario B: Low coverage (<50%) -> Ineligible / Requires human review
    matches_low_cov = [
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req 1 (Low)",
            requirement_category="Technical",
            importance="Low",  # weight 1
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.MEETS,
            score=1.0,
            reason="Meets",
        ),
        RequirementMatchResult(
            requirement_id=uuid.uuid4(),
            requirement_name="Req 2 (Mandatory)",
            requirement_category="Technical",
            importance="Mandatory",  # weight 4
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.UNKNOWN,
            score=0.0,
            reason="No data",
        ),
    ]  # Evaluated weight = 1/5 = 20% (< 50%)
    card_low_cov = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=vendor_id,
        vendor_name="Vendor Gamma",
        proposal_id=prop_id,
        matches=matches_low_cov,
        risks=[],
    )
    assert card_low_cov.coverage_percentage == 20.0
    assert card_low_cov.ranking_eligible is False
    assert card_low_cov.decision_recommendation == "requires_human_review"


def test_vendor_ranking_and_tie_preservation():
    proj_id = uuid.uuid4()

    # Vendor 1: Score 90, Risk 0
    v1 = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=uuid.uuid4(),
        vendor_name="Vendor 1",
        proposal_id=uuid.uuid4(),
        matches=[
            RequirementMatchResult(
                requirement_id=uuid.uuid4(),
                requirement_name="R1",
                requirement_category="Technical",
                importance="High",
                proposal_id=uuid.uuid4(),
                vendor_id=uuid.uuid4(),
                status=MatchStatus.MEETS,
                score=1.0,
                reason="Meets",
            )
        ],
        risks=[],
    )
    # Vendor 2: Score 90, Risk 0 (Tie with Vendor 1)
    v2 = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=uuid.uuid4(),
        vendor_name="Vendor 2",
        proposal_id=uuid.uuid4(),
        matches=[
            RequirementMatchResult(
                requirement_id=uuid.uuid4(),
                requirement_name="R1",
                requirement_category="Technical",
                importance="High",
                proposal_id=uuid.uuid4(),
                vendor_id=uuid.uuid4(),
                status=MatchStatus.MEETS,
                score=1.0,
                reason="Meets",
            )
        ],
        risks=[],
    )
    # Vendor 3: Ineligible (Mandatory failure)
    v3 = ScoringEngine.calculate_vendor_scorecard(
        project_id=proj_id,
        vendor_id=uuid.uuid4(),
        vendor_name="Vendor 3",
        proposal_id=uuid.uuid4(),
        matches=[
            RequirementMatchResult(
                requirement_id=uuid.uuid4(),
                requirement_name="R1",
                requirement_category="Technical",
                importance="Mandatory",
                proposal_id=uuid.uuid4(),
                vendor_id=uuid.uuid4(),
                status=MatchStatus.DOES_NOT_MEET,
                score=0.0,
                reason="Fails",
            )
        ],
        risks=[],
    )

    ranked = ScoringEngine.rank_vendors([v1, v2, v3])

    # v1 and v2 should tie at rank 1
    assert ranked[0].rank == 1
    assert ranked[1].rank == 1
    # v3 is ineligible -> rank None
    assert ranked[2].rank is None


@pytest.mark.parametrize(
    "category, commercial",
    [
        ("Pricing & Commercial Terms", True),
        ("Commercial Pricing", True),
        ("payment_terms", True),
        ("Technical Compliance", False),
        ("SLA & Availability", False),
        ("Security & Data Governance", False),
        ("Delivery & Milestones", False),
        ("Support & Maintenance", False),
        ("Other", False),
    ],
)
def test_requirement_categories_count_towards_the_right_score(category, commercial):
    vendor_id, prop_id = uuid.uuid4(), uuid.uuid4()
    scorecard = ScoringEngine.calculate_vendor_scorecard(
        project_id=uuid.uuid4(),
        vendor_id=vendor_id,
        vendor_name="Vendor Alpha",
        proposal_id=prop_id,
        matches=[
            RequirementMatchResult(
                requirement_id=uuid.uuid4(),
                requirement_name="Req 1",
                requirement_category=category,
                importance="High",
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.MEETS,
                score=1.0,
                reason="Meets",
            )
        ],
        risks=[],
    )

    assert scorecard.commercial_score == (100.0 if commercial else 0.0)
    assert scorecard.technical_score == (0.0 if commercial else 100.0)
