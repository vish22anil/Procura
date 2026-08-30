"""
Deterministic Procurement Risk Engine.
Detects contractual, operational, financial, and SLA compliance risks
directly from extracted facts, clauses, and requirement match failures.
"""

import uuid
from typing import List, Optional
from app.intelligence.evaluation.models import (
    MatchStatus,
    RiskSeverity,
    RiskFindingModel,
    RequirementMatchResult,
)
from app.models.fact import ProcurementFact
from app.models.clause import Clause


class RiskEngine:
    """
    Evaluates risk rules across requirements matches and extracted proposal facts.
    """

    @classmethod
    def analyze_risks(
        cls,
        project_id: uuid.UUID,
        vendor_id: uuid.UUID,
        proposal_id: uuid.UUID,
        requirement_matches: List[RequirementMatchResult],
        facts: List[ProcurementFact],
        clauses: List[Clause],
    ) -> List[RiskFindingModel]:
        """
        Executes all deterministic risk rules against evaluation results and proposal facts.
        """
        risks: List[RiskFindingModel] = []

        # ---------------------------------------------------------------------
        # 1. Requirement Match Risks (Mandatory Failures & Unknowns)
        # ---------------------------------------------------------------------
        for match in requirement_matches:
            is_mandatory = match.importance.lower() in ("mandatory", "critical")

            if match.status == MatchStatus.DOES_NOT_MEET:
                if is_mandatory:
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-MANDATORY-001",
                            severity=RiskSeverity.CRITICAL,
                            title=f"Mandatory Requirement Failed: {match.requirement_name}",
                            description=f"The vendor proposal failed mandatory requirement '{match.requirement_name}'. Reason: {match.reason}",
                            source_type="requirement",
                            source_id=str(match.requirement_id),
                            evidence_reference=match.evidence_reference,
                        )
                    )
                else:
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-REQ-FAIL-001",
                            severity=RiskSeverity.HIGH,
                            title=f"Requirement Not Satisfied: {match.requirement_name}",
                            description=f"The vendor does not satisfy requirement '{match.requirement_name}'. Reason: {match.reason}",
                            source_type="requirement",
                            source_id=str(match.requirement_id),
                            evidence_reference=match.evidence_reference,
                        )
                    )

            elif match.status == MatchStatus.UNKNOWN and is_mandatory:
                risks.append(
                    RiskFindingModel(
                        id=uuid.uuid4(),
                        project_id=project_id,
                        vendor_id=vendor_id,
                        proposal_id=proposal_id,
                        rule_id="RISK-MANDATORY-002",
                        severity=RiskSeverity.HIGH,
                        title=f"Unverified Mandatory Requirement: {match.requirement_name}",
                        description=f"No verifiable evidence was found in proposal documents for mandatory requirement '{match.requirement_name}'. Clarification required.",
                        source_type="requirement",
                        source_id=str(match.requirement_id),
                        evidence_reference=None,
                    )
                )

        # ---------------------------------------------------------------------
        # 2. Fact-Based Contractual & Commercial Risks
        # ---------------------------------------------------------------------
        for fact in facts:
            norm = fact.normalized_value or {}

            # RISK-PAYMENT-001: High upfront payment milestone (> 50%)
            if fact.fact_type == "payment_percentage":
                pct = norm.get("percentage")
                trigger = str(norm.get("trigger", "")).lower()
                if pct and float(pct) > 50.0 and ("upfront" in trigger or "advance" in trigger):
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-PAYMENT-001",
                            severity=RiskSeverity.MEDIUM,
                            title="High Upfront Payment Exposure",
                            description=f"Vendor requests {pct}% advance payment upon contract signing, creating elevated cash-flow exposure.",
                            source_type="fact",
                            source_id=str(fact.id),
                            evidence_reference=fact.evidence_reference,
                        )
                    )

            # RISK-TERMINATION-001: Excessive termination notice (> 60 days)
            elif fact.fact_type == "termination_notice":
                notice_days = norm.get("notice_days")
                if notice_days and float(notice_days) > 60.0:
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-TERMINATION-001",
                            severity=RiskSeverity.MEDIUM,
                            title="Long Termination Notice Period",
                            description=f"Agreement requires {notice_days} days written notice to terminate, limiting procurement flexibility.",
                            source_type="fact",
                            source_id=str(fact.id),
                            evidence_reference=fact.evidence_reference,
                        )
                    )

            # RISK-RENEWAL-001: Auto-renewal clause detected
            elif fact.fact_type == "renewal_period":
                risks.append(
                    RiskFindingModel(
                        id=uuid.uuid4(),
                        project_id=project_id,
                        vendor_id=vendor_id,
                        proposal_id=proposal_id,
                        rule_id="RISK-RENEWAL-001",
                        severity=RiskSeverity.MEDIUM,
                        title="Automatic Renewal Clause Detected",
                        description=f"Agreement contains automatic renewal terms: '{fact.raw_value}'. Requires opt-out calendar tracking.",
                        source_type="fact",
                        source_id=str(fact.id),
                        evidence_reference=fact.evidence_reference,
                    )
                )

            # RISK-WARRANTY-001: Short warranty duration (< 12 months)
            elif fact.fact_type == "warranty_duration":
                norm_months = norm.get("normalized_months")
                if norm_months is not None and float(norm_months) < 12.0:
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-WARRANTY-001",
                            severity=RiskSeverity.MEDIUM,
                            title="Substandard Warranty Duration",
                            description=f"Warranty coverage is only {norm_months} months, which is below the 12-month enterprise standard.",
                            source_type="fact",
                            source_id=str(fact.id),
                            evidence_reference=fact.evidence_reference,
                        )
                    )

        # ---------------------------------------------------------------------
        # 3. Clause-Level Liability & Indemnity Risks
        # ---------------------------------------------------------------------
        for clause in clauses:
            if clause.category == "liability":
                if "limitation of liability" in clause.raw_text.lower() or "capped at" in clause.raw_text.lower():
                    risks.append(
                        RiskFindingModel(
                            id=uuid.uuid4(),
                            project_id=project_id,
                            vendor_id=vendor_id,
                            proposal_id=proposal_id,
                            rule_id="RISK-LIABILITY-001",
                            severity=RiskSeverity.LOW,
                            title="Liability Cap Clause Present",
                            description="Proposal stipulates specific liability limitations and damage exclusions.",
                            source_type="clause",
                            source_id=str(clause.id),
                            evidence_reference=clause.evidence_reference,
                        )
                    )

        return risks
