"""
Weighted Scoring and Vendor Ranking Engine.
Calculates transparent dimensional scores (commercial, technical, risk) and coverage metrics.
Prevents false precision by isolating unverified criteria.
"""

import re
from typing import Dict, List, Tuple
from app.intelligence.evaluation.models import (
    MatchStatus,
    RiskSeverity,
    RequirementMatchResult,
    RiskFindingModel,
    DimensionScoreModel,
    VendorEvaluationModel,
)


class ScoringEngine:
    """
    Computes weighted multi-criteria scores, dimension breakdowns, and ranking eligibility.
    """

    IMPORTANCE_WEIGHTS: Dict[str, float] = {
        "mandatory": 4.0,
        "critical": 4.0,
        "high": 3.0,
        "important": 3.0,
        "medium": 2.0,
        "low": 1.0,
        "optional": 1.0,
    }

    COMMERCIAL_WORDS = {"commercial", "pricing", "price", "budget", "payment", "contract", "warranty"}

    @classmethod
    def is_commercial(cls, category: str) -> bool:
        """True for names like "Commercial" as well as "Pricing & Commercial Terms"."""
        return bool(cls.COMMERCIAL_WORDS & set(re.findall(r"[a-z]+", (category or "").lower())))

    @classmethod
    def get_importance_weight(cls, importance: str) -> float:
        return cls.IMPORTANCE_WEIGHTS.get(importance.lower().strip(), 2.0)

    @classmethod
    def calculate_vendor_scorecard(
        cls,
        project_id,
        vendor_id,
        vendor_name: str,
        proposal_id,
        matches: List[RequirementMatchResult],
        risks: List[RiskFindingModel],
        weights: tuple = (0.45, 0.40, 0.15),
        min_coverage: float = 50.0,
    ) -> VendorEvaluationModel:
        """
        Aggregates requirement matches and risk findings into a complete vendor scorecard.
        """
        # 1. Classify matches by dimension
        commercial_matches: List[RequirementMatchResult] = []
        technical_matches: List[RequirementMatchResult] = []

        mandatory_failures = 0
        unknown_count = 0

        for m in matches:
            if cls.is_commercial(m.requirement_category):
                commercial_matches.append(m)
            else:
                technical_matches.append(m)

            is_mandatory = m.importance.lower() in ("mandatory", "critical")
            if m.status == MatchStatus.DOES_NOT_MEET and is_mandatory:
                mandatory_failures += 1
            if m.status == MatchStatus.UNKNOWN:
                unknown_count += 1

        # 2. Calculate Dimension Scores
        comm_dim = cls._calculate_dimension_score("commercial", commercial_matches)
        tech_dim = cls._calculate_dimension_score("technical", technical_matches)
        risk_dim = cls._calculate_risk_dimension_score(risks)

        # 3. Overall Coverage Calculation
        total_weight = sum(cls.get_importance_weight(m.importance) for m in matches)
        evaluated_weight = sum(
            cls.get_importance_weight(m.importance)
            for m in matches
            if m.status not in (MatchStatus.UNKNOWN, MatchStatus.NOT_EVALUATED)
        )
        coverage_pct = round((evaluated_weight / total_weight * 100.0), 2) if total_weight > 0 else 0.0

        # 4. Composite Overall Score
        # Weights are (technical, commercial, risk) from Settings
        overall_score = round(
            (tech_dim.score * weights[0]) + (comm_dim.score * weights[1]) + (risk_dim.score * weights[2]),
            2,
        )

        # 5. Ranking Eligibility & Decision Recommendation
        # Guard: Ineligible if mandatory failure exists OR coverage < 50%
        ranking_eligible = True
        decision_rec = "qualified"

        if mandatory_failures > 0:
            ranking_eligible = False
            decision_rec = "disqualified"
            status = "ineligible"
        elif coverage_pct < min_coverage:
            ranking_eligible = False
            decision_rec = "requires_human_review"
            status = "requires_human_review"
        else:
            status = "completed"
            if overall_score >= 80.0 and len(risks) == 0:
                decision_rec = "recommended"
            else:
                decision_rec = "qualified"

        dimension_dict = {
            "commercial": comm_dim.model_dump(),
            "technical": tech_dim.model_dump(),
            "risk": risk_dim.model_dump(),
        }

        return VendorEvaluationModel(
            project_id=project_id,
            vendor_id=vendor_id,
            vendor_name=vendor_name,
            proposal_id=proposal_id,
            overall_score=overall_score,
            coverage_percentage=coverage_pct,
            commercial_score=comm_dim.score,
            technical_score=tech_dim.score,
            risk_score=risk_dim.score,
            mandatory_failures=mandatory_failures,
            unknown_count=unknown_count,
            risk_count=len(risks),
            ranking_eligible=ranking_eligible,
            dimension_scores=dimension_dict,
            status=status,
            decision_recommendation=decision_rec,
            requirement_matches=matches,
            risk_findings=risks,
        )

    @classmethod
    def _calculate_dimension_score(
        cls,
        dimension_name: str,
        matches: List[RequirementMatchResult],
    ) -> DimensionScoreModel:
        if not matches:
            return DimensionScoreModel(
                dimension=dimension_name,
                score=0.0,
                coverage_percentage=0.0,
                evaluated_count=0,
                total_count=0,
                unknown_count=0,
                critical_failures=0,
            )

        total_weight = 0.0
        evaluated_weight = 0.0
        weighted_score_sum = 0.0
        unknown_count = 0
        critical_failures = 0

        for m in matches:
            weight = cls.get_importance_weight(m.importance)
            total_weight += weight

            if m.status in (MatchStatus.UNKNOWN, MatchStatus.NOT_EVALUATED):
                unknown_count += 1
            else:
                evaluated_weight += weight
                weighted_score_sum += (m.score * weight)

            if m.importance.lower() in ("mandatory", "critical") and m.status == MatchStatus.DOES_NOT_MEET:
                critical_failures += 1

        coverage_pct = (evaluated_weight / total_weight * 100.0) if total_weight > 0 else 0.0
        raw_score = (weighted_score_sum / evaluated_weight * 100.0) if evaluated_weight > 0 else 0.0

        return DimensionScoreModel(
            dimension=dimension_name,
            score=round(raw_score, 2),
            coverage_percentage=round(coverage_pct, 2),
            evaluated_count=len(matches) - unknown_count,
            total_count=len(matches),
            unknown_count=unknown_count,
            critical_failures=critical_failures,
        )

    @classmethod
    def _calculate_risk_dimension_score(cls, risks: List[RiskFindingModel]) -> DimensionScoreModel:
        # Base 100 points, deductions per risk severity
        base_score = 100.0
        critical_count = 0

        for r in risks:
            if r.severity == RiskSeverity.CRITICAL:
                base_score -= 30.0
                critical_count += 1
            elif r.severity == RiskSeverity.HIGH:
                base_score -= 15.0
            elif r.severity == RiskSeverity.MEDIUM:
                base_score -= 5.0
            elif r.severity == RiskSeverity.LOW:
                base_score -= 2.0

        final_score = max(0.0, min(100.0, base_score))

        return DimensionScoreModel(
            dimension="risk",
            score=round(final_score, 2),
            coverage_percentage=100.0,
            evaluated_count=len(risks),
            total_count=len(risks),
            unknown_count=0,
            critical_failures=critical_count,
        )

    @classmethod
    def rank_vendors(cls, vendors: List[VendorEvaluationModel]) -> List[VendorEvaluationModel]:
        """
        Ranks eligible vendors deterministically with tie preservation.
        Ineligible vendors receive rank = None.
        """
        # Separate eligible and ineligible
        eligible = [v for v in vendors if v.ranking_eligible]
        ineligible = [v for v in vendors if not v.ranking_eligible]

        # Sort eligible descending by overall_score, then lowest risk_count, then highest coverage
        eligible.sort(
            key=lambda v: (v.overall_score, -v.risk_count, v.coverage_percentage),
            reverse=True,
        )

        current_rank = 1
        for i, v in enumerate(eligible):
            if i > 0:
                prev = eligible[i - 1]
                # Tie condition
                if prev.overall_score == v.overall_score and prev.risk_count == v.risk_count:
                    v.rank = prev.rank
                else:
                    v.rank = current_rank
            else:
                v.rank = current_rank
            current_rank += 1

        for inelig in ineligible:
            inelig.rank = None

        return eligible + ineligible
