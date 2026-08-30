import uuid
from datetime import datetime, timezone
from typing import Optional, Any, List
from sqlalchemy.orm import Session
from app.models.audit import AuditEvent


class AuditService:
    """
    Service for recording and querying immutable audit events.
    """

    @staticmethod
    def log_event(
        db: Session,
        project_id: uuid.UUID,
        event_type: str,
        actor_id: str,
        entity_type: str,
        description: str,
        entity_id: Optional[Any] = None,
        metadata_json: Optional[Any] = None,
        metadata: Optional[Any] = None,
    ) -> AuditEvent:
        """
        Record an immutable canonical audit event in the database.
        """
        payload = metadata_json if metadata_json is not None else metadata

        event = AuditEvent(
            project_id=project_id,
            event_type=event_type,
            actor_id=actor_id,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id is not None else None,
            description=description,
            metadata_json=payload,
            timestamp=datetime.now(timezone.utc),
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def get_events_for_project(
        db: Session,
        project_id: uuid.UUID,
        limit: int = 100,
    ) -> List[AuditEvent]:
        """
        Retrieve ordered timeline of audit events for a procurement project.
        """
        return (
            db.query(AuditEvent)
            .filter(AuditEvent.project_id == project_id)
            .order_by(AuditEvent.timestamp.desc())
            .limit(limit)
            .all()
        )
