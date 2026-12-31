"""
Evaluation Service.
Orchestrates requirement matching, risk evaluation, weighted scoring, persistence,
ProposalFinding generation for human review, and canonical audit trails.
"""

import time
import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.models.setting import ScoringSetting
from app.intelligence.evaluation.matcher import RequirementMatcher
from app.intelligence.evaluation.risk_engine import RiskEngine
from app.intelligence.evaluation.scoring import ScoringEngine
from app.intelligence.evaluation.models import (
    RequirementMatchResult,
    RiskFindingModel,
    VendorEvaluationModel,
    MultiVendorComparisonMatrix,
)
from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.fact import ProcurementFact
from app.models.clause import Clause
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference
from app.models.requirement_evaluation import RequirementEvaluation
from app.models.vendor_evaluation import VendorEvaluation
from app.models.risk_finding import RiskFinding
from app.services.audit_service import AuditService


def scoring_options(db: Session) -> dict:
    saved = db.get(ScoringSetting, 1)
    if not saved:
        return {}
    return {
        "weights": (saved.technical_weight / 100, saved.commercial_weight / 100, saved.risk_weight / 100),
        "min_coverage": float(saved.min_coverage),
    }


class EvaluationService:
    """
    Manages project-level multi-vendor evaluation lifecycles.
    """

    @classmethod
    def run_project_evaluation(
        cls,
        db: Session,
        project_id: uuid.UUID,
    ) -> MultiVendorComparisonMatrix:
        """
        Idempotently executes requirement matching, risk analysis, and vendor scoring.
        """
        start_clock = time.perf_counter()

        # 1. Validate project existence
        project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
        if not project:
            raise ValueError(f"Procurement project '{project_id}' was not found.")

        # 2. Audit: evaluation_started
        AuditService.log_event(
            db=db,
            project_id=project_id,
            event_type="evaluation_started",
            actor_id="evaluation_engine",
            entity_type="project",
            entity_id=project_id,
            description=f"Started deterministic requirement matching and evaluation for '{project.name}'.",
            metadata_json={"project_id": str(project_id)},
        )

        # 3. Load requirements
        requirements = db.query(Requirement).filter(Requirement.project_id == project_id).all()

        # 4. Load vendors with proposals
        vendors = db.query(Vendor).filter(Vendor.project_id == project_id).all()

        vendor_scorecards: List[VendorEvaluationModel] = []
        all_matches: List[RequirementMatchResult] = []
        all_risks: List[RiskFindingModel] = []

        for vendor in vendors:
            # Find proposal for this vendor
            proposal = (
                db.query(Proposal)
                .filter(Proposal.project_id == project_id, Proposal.vendor_id == vendor.id)
                .order_by(Proposal.created_at.desc())
                .first()
            )
            if not proposal:
                continue

            # Load facts and clauses
            facts = db.query(ProcurementFact).filter(ProcurementFact.proposal_id == proposal.id).all()
            clauses = db.query(Clause).filter(Clause.proposal_id == proposal.id).all()

            # Execute requirement matching
            vendor_matches: List[RequirementMatchResult] = []
            for req in requirements:
                match_result = RequirementMatcher.evaluate_requirement(
                    requirement=req,
                    proposal_id=proposal.id,
                    vendor_id=vendor.id,
                    facts=facts,
                    clauses=clauses,
                )
                vendor_matches.append(match_result)
                all_matches.append(match_result)

            # Execute risk analysis
            vendor_risks = RiskEngine.analyze_risks(
                project_id=project_id,
                vendor_id=vendor.id,
                proposal_id=proposal.id,
                requirement_matches=vendor_matches,
                facts=facts,
                clauses=clauses,
            )
            all_risks.extend(vendor_risks)

            # Calculate vendor scorecard
            scorecard = ScoringEngine.calculate_vendor_scorecard(
                **scoring_options(db),
                project_id=project_id,
                vendor_id=vendor.id,
                vendor_name=vendor.name,
                proposal_id=proposal.id,
                matches=vendor_matches,
                risks=vendor_risks,
            )
            vendor_scorecards.append(scorecard)

        # 5. Rank vendors deterministically
        ranked_vendors = ScoringEngine.rank_vendors(vendor_scorecards)

        # 6. Idempotent Database Persistence Cleanup
        db.query(RequirementEvaluation).filter(RequirementEvaluation.project_id == project_id).delete()
        db.query(VendorEvaluation).filter(VendorEvaluation.project_id == project_id).delete()
        db.query(RiskFinding).filter(RiskFinding.project_id == project_id).delete()
        # Clean up previous automated findings (leave manual review actions)
        db.query(ProposalFinding).filter(
            ProposalFinding.proposal_id.in_([v.proposal_id for v in ranked_vendors]),
            ProposalFinding.status == "pending",
        ).delete(synchronize_session=False)
        db.flush()

        # 7. Persist RequirementEvaluation records
        for m in all_matches:
            req_eval = RequirementEvaluation(
                id=uuid.uuid4(),
                project_id=project_id,
                proposal_id=m.proposal_id,
                vendor_id=m.vendor_id,
                requirement_id=m.requirement_id,
                fact_id=m.source_fact_id,
                status=m.status.value,
                score=m.score,
                reason=m.reason,
                extracted_value=m.extracted_value,
                target_value=m.target_value,
                evidence_reference=m.evidence_reference,
            )
            db.add(req_eval)

            # Generate ProposalFinding for Human Review
            finding = ProposalFinding(
                id=uuid.uuid4(),
                proposal_id=m.proposal_id,
                requirement_id=m.requirement_id,
                finding_type="compliance" if m.status.value == "meets" else "deviation",
                title=f"{m.requirement_name}: {m.status.value.upper()}",
                description=m.reason,
                extracted_value=m.extracted_value or m.target_value,
                confidence=1.0 if m.evidence_reference else 0.5,
                status="pending",
            )
            db.add(finding)

            if m.evidence_reference:
                ev = EvidenceReference(
                    id=uuid.uuid4(),
                    proposal_id=m.proposal_id,
                    finding_id=finding.id,
                    page_number=m.evidence_reference.get("page_number"),
                    quoted_text=m.evidence_reference.get("quoted_text"),
                    bounding_box=m.evidence_reference.get("bounding_box"),
                    extraction_method=m.evidence_reference.get("extraction_method", "rule_matcher"),
                    confidence=1.0,
                )
                db.add(ev)

        # 8. Persist RiskFinding records
        for r in all_risks:
            risk_orm = RiskFinding(
                id=r.id or uuid.uuid4(),
                project_id=project_id,
                vendor_id=r.vendor_id,
                proposal_id=r.proposal_id,
                rule_id=r.rule_id,
                severity=r.severity.value,
                title=r.title,
                description=r.description,
                source_type=r.source_type,
                source_id=r.source_id,
                evidence_reference=r.evidence_reference,
            )
            db.add(risk_orm)

            # Generate Risk finding for Human Review
            risk_finding = ProposalFinding(
                id=uuid.uuid4(),
                proposal_id=r.proposal_id,
                requirement_id=uuid.UUID(r.source_id) if (r.source_type == "requirement" and r.source_id) else None,
                finding_type="risk",
                title=f"[{r.severity.value.upper()}] {r.title}",
                description=r.description,
                extracted_value=r.rule_id,
                confidence=1.0,
                status="pending",
            )
            db.add(risk_finding)

            if r.evidence_reference:
                ev = EvidenceReference(
                    id=uuid.uuid4(),
                    proposal_id=r.proposal_id,
                    finding_id=risk_finding.id,
                    page_number=r.evidence_reference.get("page_number"),
                    quoted_text=r.evidence_reference.get("quoted_text"),
                    bounding_box=r.evidence_reference.get("bounding_box"),
                    extraction_method="risk_engine",
                    confidence=1.0,
                )
                db.add(ev)

        # 9. Persist VendorEvaluation records
        for v in ranked_vendors:
            v_orm = VendorEvaluation(
                id=uuid.uuid4(),
                project_id=project_id,
                vendor_id=v.vendor_id,
                proposal_id=v.proposal_id,
                overall_score=v.overall_score,
                coverage_percentage=v.coverage_percentage,
                commercial_score=v.commercial_score,
                technical_score=v.technical_score,
                risk_score=v.risk_score,
                mandatory_failures=v.mandatory_failures,
                unknown_count=v.unknown_count,
                risk_count=v.risk_count,
                ranking_eligible=v.ranking_eligible,
                rank=v.rank,
                dimension_scores=v.dimension_scores,
                status=v.status,
                decision_recommendation=v.decision_recommendation,
            )
            db.add(v_orm)

        db.commit()

        duration = round(time.perf_counter() - start_clock, 4)

        # 10. Audit: evaluation_completed
        AuditService.log_event(
            db=db,
            project_id=project_id,
            event_type="evaluation_completed",
            actor_id="evaluation_engine",
            entity_type="project",
            entity_id=project_id,
            description=f"Evaluation completed for '{project.name}': {len(ranked_vendors)} vendors evaluated in {duration}s.",
            metadata_json={
                "project_id": str(project_id),
                "vendors_evaluated": len(ranked_vendors),
                "requirements_evaluated": len(requirements),
                "risks_generated": len(all_risks),
                "duration_seconds": duration,
            },
        )

        return MultiVendorComparisonMatrix(
            project_id=project_id,
            project_name=project.name,
            total_vendors=len(vendors),
            evaluated_vendors=len(ranked_vendors),
            ranking_eligible_vendors=len([v for v in ranked_vendors if v.ranking_eligible]),
            vendors=ranked_vendors,
        )

    # -------------------------------------------------------------------------
    # Retrieval Methods
    # -------------------------------------------------------------------------

    @classmethod
    def get_comparison_matrix(cls, db: Session, project_id: uuid.UUID) -> MultiVendorComparisonMatrix:
        project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
        if not project:
            raise ValueError(f"Project '{project_id}' not found.")

        vendor_evals = db.query(VendorEvaluation).filter(VendorEvaluation.project_id == project_id).all()
        if not vendor_evals:
            has_proposals = db.query(Proposal).filter(Proposal.project_id == project_id).first() is not None
            if has_proposals:
                return cls.run_project_evaluation(db=db, project_id=project_id)

        vendor_map = {v.id: v.name for v in db.query(Vendor).filter(Vendor.project_id == project_id).all()}

        vendors_out: List[VendorEvaluationModel] = []
        for ve in vendor_evals:
            # Load matches for vendor
            matches_orm = (
                db.query(RequirementEvaluation)
                .filter(RequirementEvaluation.project_id == project_id, RequirementEvaluation.vendor_id == ve.vendor_id)
                .all()
            )
            req_map = {r.id: (r.name, r.category or "General", r.importance) for r in db.query(Requirement).filter(Requirement.project_id == project_id).all()}

            matches_out = [
                RequirementMatchResult(
                    requirement_id=m.requirement_id,
                    requirement_name=req_map.get(m.requirement_id, ("Requirement", "General", "Mandatory"))[0],
                    requirement_category=req_map.get(m.requirement_id, ("Requirement", "General", "Mandatory"))[1],
                    importance=req_map.get(m.requirement_id, ("Requirement", "General", "Mandatory"))[2],
                    proposal_id=m.proposal_id,
                    vendor_id=m.vendor_id,
                    status=m.status,
                    score=m.score,
                    reason=m.reason,
                    extracted_value=m.extracted_value,
                    target_value=m.target_value,
                    source_fact_id=m.fact_id,
                    evidence_reference=m.evidence_reference,
                )
                for m in matches_orm
            ]

            risks_orm = (
                db.query(RiskFinding)
                .filter(RiskFinding.project_id == project_id, RiskFinding.vendor_id == ve.vendor_id)
                .all()
            )
            risks_out = [
                RiskFindingModel(
                    id=r.id,
                    project_id=r.project_id,
                    vendor_id=r.vendor_id,
                    proposal_id=r.proposal_id,
                    rule_id=r.rule_id,
                    severity=r.severity,
                    title=r.title,
                    description=r.description,
                    source_type=r.source_type,
                    source_id=r.source_id,
                    evidence_reference=r.evidence_reference,
                )
                for r in risks_orm
            ]

            vendors_out.append(
                VendorEvaluationModel(
                    id=ve.id,
                    project_id=ve.project_id,
                    vendor_id=ve.vendor_id,
                    vendor_name=vendor_map.get(ve.vendor_id, "Vendor"),
                    proposal_id=ve.proposal_id,
                    overall_score=ve.overall_score,
                    coverage_percentage=ve.coverage_percentage,
                    commercial_score=ve.commercial_score,
                    technical_score=ve.technical_score,
                    risk_score=ve.risk_score,
                    mandatory_failures=ve.mandatory_failures,
                    unknown_count=ve.unknown_count,
                    risk_count=ve.risk_count,
                    ranking_eligible=ve.ranking_eligible,
                    rank=ve.rank,
                    dimension_scores=ve.dimension_scores or {},
                    status=ve.status,
                    decision_recommendation=ve.decision_recommendation,
                    requirement_matches=matches_out,
                    risk_findings=risks_out,
                )
            )

        return MultiVendorComparisonMatrix(
            project_id=project_id,
            project_name=project.name,
            total_vendors=len(vendor_map),
            evaluated_vendors=len(vendors_out),
            ranking_eligible_vendors=len([v for v in vendors_out if v.ranking_eligible]),
            vendors=vendors_out,
        )

    @classmethod
    def get_requirement_evaluations(
        cls,
        db: Session,
        project_id: uuid.UUID,
        vendor_id: Optional[uuid.UUID] = None,
        requirement_id: Optional[uuid.UUID] = None,
    ) -> List[RequirementEvaluation]:
        q = db.query(RequirementEvaluation).filter(RequirementEvaluation.project_id == project_id)
        if vendor_id:
            q = q.filter(RequirementEvaluation.vendor_id == vendor_id)
        if requirement_id:
            q = q.filter(RequirementEvaluation.requirement_id == requirement_id)
        return q.all()

    @classmethod
    def get_vendor_evaluations(
        cls,
        db: Session,
        project_id: uuid.UUID,
    ) -> List[VendorEvaluation]:
        return db.query(VendorEvaluation).filter(VendorEvaluation.project_id == project_id).all()

    @classmethod
    def get_project_risks(
        cls,
        db: Session,
        project_id: uuid.UUID,
        vendor_id: Optional[uuid.UUID] = None,
        severity: Optional[str] = None,
    ) -> List[RiskFinding]:
        q = db.query(RiskFinding).filter(RiskFinding.project_id == project_id)
        if vendor_id:
            q = q.filter(RiskFinding.vendor_id == vendor_id)
        if severity:
            q = q.filter(RiskFinding.severity == severity.lower().strip())
        return q.all()
