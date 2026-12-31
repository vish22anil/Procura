"""
Deterministic Requirement Matcher.
Evaluates structured procurement requirements against extracted facts and clauses.
Generates explainable, evidence-backed match results without LLM hallucinations.
"""

import uuid
from typing import Any, Dict, List, Optional
from app.intelligence.evaluation.models import (
    MatchStatus,
    EvaluationOperator,
    RequirementMatchResult,
)
from app.intelligence.evaluation.normalization import Normalizer
from app.models.requirement import Requirement
from app.models.fact import ProcurementFact
from app.models.clause import Clause


class RequirementMatcher:
    """
    Evaluates a single requirement against vendor proposal facts deterministically.
    """

    @classmethod
    def evaluate_requirement(
        cls,
        requirement: Requirement,
        proposal_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        clauses: Optional[List[Clause]] = None,
    ) -> RequirementMatchResult:
        """
        Evaluates one requirement against the vendor's extracted facts and clauses.
        """
        # 1. Parse evaluation criteria from explicit fields or textual description
        if requirement.evaluation_field and requirement.operator and requirement.target_value:
            field = requirement.evaluation_field.lower().strip()
            op = EvaluationOperator(requirement.operator.lower().strip())
            target_val = requirement.target_value
            target_unit = requirement.target_unit
            target_currency = requirement.target_currency
        else:
            field, op, target_val, target_unit, target_currency = Normalizer.parse_criteria_from_text(
                name=requirement.name,
                description=requirement.description,
                acceptance_criteria=requirement.acceptance_criteria,
                category=requirement.category,
            )

        # Criteria saved on a requirement arrive as text
        numeric_fields = (
            "sla", "response_time", "price", "implementation_duration", "contract_duration", "warranty_duration"
        )
        if field in numeric_fields and isinstance(target_val, str):
            try:
                target_val = float(target_val.replace(",", ""))
            except ValueError:
                return cls._match_generic_text(requirement, proposal_id, vendor_id, facts, clauses or [])

        # 2. Match based on field type
        if field == "sla":
            return cls._match_sla(requirement, proposal_id, vendor_id, facts, target_val)
        elif field == "response_time":
            return cls._match_response_time(requirement, proposal_id, vendor_id, facts, target_val)
        elif field == "price":
            return cls._match_price(requirement, proposal_id, vendor_id, facts, target_val, target_currency)
        elif field == "implementation_duration":
            return cls._match_implementation(requirement, proposal_id, vendor_id, facts, target_val, target_unit)
        elif field == "contract_duration":
            return cls._match_contract_duration(requirement, proposal_id, vendor_id, facts, target_val, target_unit)
        elif field == "warranty_duration":
            return cls._match_warranty(requirement, proposal_id, vendor_id, facts, target_val, target_unit)
        elif field == "support_hours":
            return cls._match_support_hours(requirement, proposal_id, vendor_id, facts, str(target_val))
        elif field == "compliance":
            return cls._match_compliance(requirement, proposal_id, vendor_id, facts, clauses or [], str(target_val))
        elif field == "certification":
            return cls._match_certification(requirement, proposal_id, vendor_id, facts, str(target_val))
        elif field == "payment_term":
            return cls._match_payment_terms(requirement, proposal_id, vendor_id, facts, target_val)
        else:
            return cls._match_generic_text(requirement, proposal_id, vendor_id, facts, clauses or [])

    # -------------------------------------------------------------------------
    # Dimension Matching Handlers
    # -------------------------------------------------------------------------

    @classmethod
    def _match_sla(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_val: float,
    ) -> RequirementMatchResult:
        sla_facts = [f for f in facts if f.fact_type == "sla"]
        if not sla_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "SLA",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No SLA or uptime commitments were extracted from the proposal.",
                target_value=f">= {target_val}%",
            )

        # Take primary SLA fact
        best_fact = sla_facts[0]
        norm = best_fact.normalized_value or {}
        extracted_pct = norm.get("value")
        if extracted_pct is None:
            extracted_pct = norm.get("availability_pct")

        if extracted_pct is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "SLA",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="SLA commitment extracted, but percentage value could not be reliably determined.",
                source_fact_id=best_fact.id,
                evidence_reference=best_fact.evidence_reference,
            )

        extracted_val_float = float(extracted_pct)
        if extracted_val_float >= float(target_val):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Extracted availability of {extracted_val_float}% satisfies the required threshold of >= {target_val}%."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Extracted availability of {extracted_val_float}% fails the required threshold of >= {target_val}%."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "SLA",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_val_float}%",
            target_value=f">= {target_val}%",
            source_fact_id=best_fact.id,
            evidence_reference=best_fact.evidence_reference,
        )

    @classmethod
    def _match_certification(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_val: str,
    ) -> RequirementMatchResult:
        wanted = "".join(target_val.upper().split())
        found = [f for f in facts if f.fact_type == "certification"]
        match = next(
            (f for f in found if "".join((f.normalized_value or {}).get("name", "").split()) == wanted), None
        )
        # A certificate that is not mentioned stays unknown, so a person checks it.
        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Compliance",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.MEETS if match else MatchStatus.UNKNOWN,
            score=1.0 if match else 0.0,
            reason=f"The proposal mentions {target_val}." if match else f"{target_val} was not found in the proposal.",
            extracted_value=match.raw_value if match else None,
            target_value=target_val,
            source_fact_id=match.id if match else None,
            evidence_reference=match.evidence_reference if match else None,
        )

    @classmethod
    def _match_response_time(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_hours: float,
    ) -> RequirementMatchResult:
        resp_facts = [f for f in facts if f.fact_type == "response_time"]
        if not resp_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Technical",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No incident response time commitment was extracted from the proposal.",
                target_value=f"<= {target_hours} hours",
            )

        fact = resp_facts[0]
        norm = fact.normalized_value or {}
        extracted_hours = norm.get("hours", norm.get("response_time_hours"))

        if extracted_hours is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Technical",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="Response time clause found but hours could not be parsed.",
                source_fact_id=fact.id,
                evidence_reference=fact.evidence_reference,
            )

        extracted_float = float(extracted_hours)
        if extracted_float <= float(target_hours):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Guaranteed response time of {extracted_float} hours is within required limit of <= {target_hours} hours."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Guaranteed response time of {extracted_float} hours exceeds required limit of <= {target_hours} hours."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Technical",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_float} hours",
            target_value=f"<= {target_hours} hours",
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_price(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_amount: float,
        target_currency: Optional[str],
    ) -> RequirementMatchResult:
        price_facts = [f for f in facts if f.fact_type == "price"]
        if not price_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No pricing details were extracted from proposal clauses or tables.",
                target_value=f"<= {target_currency or ''} {target_amount:,.2f}".strip(),
            )

        # Select primary total/annual pricing fact
        primary_fact = price_facts[0]
        for pf in price_facts:
            freq = (pf.normalized_value or {}).get("frequency", "")
            if freq in ("annual", "total"):
                primary_fact = pf
                break

        norm = primary_fact.normalized_value or {}
        extracted_amount = norm.get("amount")
        extracted_curr = norm.get("currency") or primary_fact.currency

        if extracted_amount is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="Price figure could not be numerically determined.",
                source_fact_id=primary_fact.id,
                evidence_reference=primary_fact.evidence_reference,
            )

        # Guard: Check currency compatibility
        if target_currency and extracted_curr and target_currency.upper() != extracted_curr.upper():
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason=f"Currency mismatch: Proposal quotes {extracted_curr} {extracted_amount:,.2f}, while requirement specifies {target_currency}. FX conversion is not simulated.",
                extracted_value=f"{extracted_curr} {extracted_amount:,.2f}",
                target_value=f"{target_currency} {target_amount:,.2f}",
                source_fact_id=primary_fact.id,
                evidence_reference=primary_fact.evidence_reference,
            )

        extracted_float = float(extracted_amount)
        if extracted_float <= float(target_amount):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Proposed price of {extracted_curr or ''} {extracted_float:,.2f} is within budget limit of <= {target_currency or ''} {target_amount:,.2f}."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Proposed price of {extracted_curr or ''} {extracted_float:,.2f} exceeds budget limit of <= {target_currency or ''} {target_amount:,.2f}."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Commercial",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_curr or ''} {extracted_float:,.2f}".strip(),
            target_value=f"<= {target_currency or ''} {target_amount:,.2f}".strip(),
            source_fact_id=primary_fact.id,
            evidence_reference=primary_fact.evidence_reference,
        )

    @classmethod
    def _match_implementation(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_days: float,
        target_unit: Optional[str],
    ) -> RequirementMatchResult:
        impl_facts = [f for f in facts if f.fact_type == "implementation_duration"]
        if not impl_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Technical",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No implementation or deployment timeline was extracted from proposal.",
                target_value=f"<= {target_days} days",
            )

        if target_unit:
            target_days = Normalizer.normalize_duration_to_days(float(target_days), target_unit) or target_days

        fact = impl_facts[0]
        norm = fact.normalized_value or {}
        extracted_days = norm.get("normalized_days")
        if extracted_days is None:
            extracted_val = norm.get("duration_value")
            unit = norm.get("duration_unit", "days")
            if extracted_val is not None:
                extracted_days = Normalizer.normalize_duration_to_days(float(extracted_val), unit)

        if extracted_days is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Technical",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="Implementation clause found, but days could not be parsed.",
                source_fact_id=fact.id,
                evidence_reference=fact.evidence_reference,
            )

        extracted_float = float(extracted_days)
        if extracted_float <= float(target_days):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Proposed implementation timeline of {extracted_float:.0f} days is within required <= {target_days:.0f} days."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Proposed implementation timeline of {extracted_float:.0f} days exceeds required limit of <= {target_days:.0f} days."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Technical",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_float:.0f} days",
            target_value=f"<= {target_days:.0f} days",
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_contract_duration(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_months: float,
        target_unit: Optional[str],
    ) -> RequirementMatchResult:
        contract_facts = [f for f in facts if f.fact_type == "contract_duration"]
        if not contract_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No contract term duration was extracted from proposal.",
                target_value=f">= {target_months:.0f} months",
            )

        fact = contract_facts[0]
        norm = fact.normalized_value or {}
        extracted_months = norm.get("normalized_months")
        if extracted_months is None:
            val = norm.get("duration_value")
            unit = norm.get("duration_unit", "months")
            if val is not None:
                extracted_months = Normalizer.normalize_duration_to_months(float(val), unit)

        if extracted_months is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="Contract term clause found but duration in months could not be parsed.",
                source_fact_id=fact.id,
                evidence_reference=fact.evidence_reference,
            )

        extracted_float = float(extracted_months)
        if extracted_float >= float(target_months):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Proposed contract duration of {extracted_float:.0f} months satisfies required >= {target_months:.0f} months."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Proposed contract duration of {extracted_float:.0f} months is less than required >= {target_months:.0f} months."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Commercial",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_float:.0f} months",
            target_value=f">= {target_months:.0f} months",
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_warranty(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_months: float,
        target_unit: Optional[str],
    ) -> RequirementMatchResult:
        warr_facts = [f for f in facts if f.fact_type == "warranty_duration"]
        if not warr_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No warranty commitments were extracted from proposal.",
                target_value=f">= {target_months:.0f} months",
            )

        fact = warr_facts[0]
        norm = fact.normalized_value or {}
        extracted_months = norm.get("normalized_months")
        if extracted_months is None:
            val = norm.get("duration_value")
            unit = norm.get("duration_unit", "months")
            if val is not None:
                extracted_months = Normalizer.normalize_duration_to_months(float(val), unit)

        if extracted_months is None:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="Warranty clause found but duration could not be parsed.",
                source_fact_id=fact.id,
                evidence_reference=fact.evidence_reference,
            )

        extracted_float = float(extracted_months)
        if extracted_float >= float(target_months):
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Proposed warranty period of {extracted_float:.0f} months satisfies required >= {target_months:.0f} months."
        else:
            status = MatchStatus.DOES_NOT_MEET
            score = 0.0
            reason = f"Proposed warranty period of {extracted_float:.0f} months is shorter than required >= {target_months:.0f} months."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Commercial",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=f"{extracted_float:.0f} months",
            target_value=f">= {target_months:.0f} months",
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_support_hours(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_hours: str,
    ) -> RequirementMatchResult:
        supp_facts = [f for f in facts if f.fact_type == "support_hours"]
        if not supp_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Technical",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No support coverage hours were extracted from proposal.",
                target_value=target_hours,
            )

        fact = supp_facts[0]
        norm = fact.normalized_value or {}
        extracted_cov = str(norm.get("coverage", "")).lower()

        if "24x7" in target_hours.lower():
            if "24x7" in extracted_cov or "24/7" in extracted_cov:
                status = MatchStatus.MEETS
                score = 1.0
                reason = "Vendor commits to standard 24x7 round-the-clock support coverage."
            elif "8x5" in extracted_cov:
                status = MatchStatus.PARTIALLY_MEETS
                score = 0.5
                reason = "Vendor offers 8x5 business-hours support, which only partially meets 24x7 requirement."
            else:
                status = MatchStatus.DOES_NOT_MEET
                score = 0.0
                reason = f"Extracted support coverage '{extracted_cov}' does not satisfy 24x7 requirement."
        else:
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Support commitment '{extracted_cov}' verified."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Technical",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=extracted_cov.upper() if extracted_cov else "SUPPORT",
            target_value=target_hours,
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_payment_terms(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        target_val: Any,
    ) -> RequirementMatchResult:
        pay_facts = [f for f in facts if f.fact_type in ("payment_term", "payment_percentage")]
        if not pay_facts:
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "Commercial",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.UNKNOWN,
                score=0.0,
                reason="No payment terms or milestones were extracted from proposal.",
                target_value=f"Net {target_val}" if target_val else "Standard payment terms",
            )

        fact = pay_facts[0]
        norm = fact.normalized_value or {}
        credit_days = norm.get("credit_days")
        if credit_days is not None and target_val:
            try:
                target_days = float(target_val)
                if float(credit_days) >= target_days:
                    status = MatchStatus.MEETS
                    score = 1.0
                    reason = f"Payment credit term of Net {credit_days} days satisfies required Net {target_days:.0f} days."
                else:
                    status = MatchStatus.PARTIALLY_MEETS
                    score = 0.5
                    reason = f"Payment credit term of Net {credit_days} days is shorter than desired Net {target_days:.0f} days."
            except ValueError:
                status = MatchStatus.MEETS
                score = 1.0
                reason = f"Extracted payment term: Net {credit_days} days."
        else:
            status = MatchStatus.MEETS
            score = 1.0
            reason = f"Payment structure extracted: {fact.raw_value}."

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Commercial",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=status,
            score=score,
            reason=reason,
            extracted_value=fact.raw_value,
            target_value=f"Net {target_val}" if target_val else "Net Days",
            source_fact_id=fact.id,
            evidence_reference=fact.evidence_reference,
        )

    @classmethod
    def _match_compliance(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        clauses: List[Clause],
        cert_name: str,
    ) -> RequirementMatchResult:
        clean_cert = cert_name.upper()
        # Search in security/compliance clauses
        for clause in clauses:
            if clean_cert in clause.raw_text.upper():
                return RequirementMatchResult(
                    requirement_id=req.id,
                    requirement_name=req.name,
                    requirement_category=req.category or "Compliance",
                    importance=req.importance,
                    proposal_id=prop_id,
                    vendor_id=vendor_id,
                    status=MatchStatus.MEETS,
                    score=1.0,
                    reason=f"Verifiable certification commitment for {clean_cert} identified in {clause.title}.",
                    extracted_value=clean_cert,
                    target_value=clean_cert,
                    evidence_reference=clause.evidence_reference,
                )

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "Compliance",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.UNKNOWN,
            score=0.0,
            reason=f"No explicit mention of {clean_cert} certification found in proposal clauses.",
            target_value=clean_cert,
        )

    @classmethod
    def _match_generic_text(
        cls,
        req: Requirement,
        prop_id: uuid.UUID,
        vendor_id: uuid.UUID,
        facts: List[ProcurementFact],
        clauses: List[Clause],
    ) -> RequirementMatchResult:
        # Search across clauses for matching keyword categories
        category = (req.category or "").lower()
        matching_clauses = [c for c in clauses if c.category.lower() == category or category in c.raw_text.lower()]

        if matching_clauses:
            clause = matching_clauses[0]
            return RequirementMatchResult(
                requirement_id=req.id,
                requirement_name=req.name,
                requirement_category=req.category or "General",
                importance=req.importance,
                proposal_id=prop_id,
                vendor_id=vendor_id,
                status=MatchStatus.MEETS,
                score=1.0,
                reason=f"Addressed in clause '{clause.title}'.",
                extracted_value=clause.title,
                target_value=req.name,
                evidence_reference=clause.evidence_reference,
            )

        return RequirementMatchResult(
            requirement_id=req.id,
            requirement_name=req.name,
            requirement_category=req.category or "General",
            importance=req.importance,
            proposal_id=prop_id,
            vendor_id=vendor_id,
            status=MatchStatus.UNKNOWN,
            score=0.0,
            reason="Requirement criteria not explicitly covered in extracted proposal sections.",
            target_value=req.name,
        )
