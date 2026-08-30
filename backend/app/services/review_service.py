import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.finding import ProposalFinding
from app.models.review import ReviewAction
from app.models.clarification import ClarificationRequest
from app.schemas.review import ReviewActionCreate
from app.schemas.clarification import ClarificationRequestCreate
from app.services.audit_service import AuditService


class ReviewService:
    """
    Domain service for human-in-the-loop inspection, review action recording, and RFQ clarifications.
    """

    @staticmethod
    def record_review_action(
        db: Session,
        action_in: ReviewActionCreate,
    ) -> ReviewAction:
        # 1. Fetch finding
        finding = db.query(ProposalFinding).filter(ProposalFinding.id == action_in.finding_id).first()
        if not finding:
            raise ValueError(f"Finding with ID {action_in.finding_id} not found.")

        # 2. Append immutable review action record
        action_record = ReviewAction(
            finding_id=action_in.finding_id,
            proposal_id=action_in.proposal_id,
            reviewer=action_in.reviewer,
            action=action_in.action,
            comment=action_in.comment,
        )
        db.add(action_record)

        # 3. Update current finding status
        if action_in.action == "accept":
            finding.status = "accepted"
        elif action_in.action == "reject":
            finding.status = "rejected"
        elif action_in.action == "request_clarification":
            finding.status = "clarification_requested"

        finding.reviewed_by = action_in.reviewer
        finding.reviewed_at = datetime.now(timezone.utc)
        finding.review_notes = action_in.comment

        db.commit()
        db.refresh(action_record)
        db.refresh(finding)

        # 4. Record audit event
        AuditService.log_event(
            db=db,
            project_id=finding.proposal.project_id,
            event_type="evidence_reviewed",
            actor_id=action_in.reviewer,
            entity_type="finding",
            entity_id=str(finding.id),
            description=f"Reviewer {action_in.reviewer} executed '{action_in.action}' on finding '{finding.title}'.",
            metadata_json={"action": action_in.action, "comment": action_in.comment},
        )

        return action_record

    @staticmethod
    def create_clarification_request(
        db: Session,
        clarification_in: ClarificationRequestCreate,
    ) -> ClarificationRequest:
        clarification = ClarificationRequest(
            project_id=clarification_in.project_id,
            proposal_id=clarification_in.proposal_id,
            vendor_id=clarification_in.vendor_id,
            requirement_id=clarification_in.requirement_id,
            finding_id=clarification_in.finding_id,
            subject=clarification_in.subject,
            message=clarification_in.message,
            status=clarification_in.status,
            created_by=clarification_in.created_by,
        )
        db.add(clarification)
        db.commit()
        db.refresh(clarification)

        AuditService.log_event(
            db=db,
            project_id=clarification.project_id,
            event_type="evidence_reviewed",
            actor_id=clarification.created_by,
            entity_type="clarification",
            entity_id=str(clarification.id),
            description=f"Staged clarification request '{clarification.subject}' to vendor.",
        )

        return clarification
