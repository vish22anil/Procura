import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import Optional, Any, List
from sqlalchemy.orm import Session
from app.core.context import current_actor
from app.models.audit import AuditEvent


def _entry_hash(event: AuditEvent) -> str:
    timestamp = event.timestamp
    if timestamp.tzinfo is not None:
        timestamp = timestamp.astimezone(timezone.utc).replace(tzinfo=None)
    fields = [
        str(event.project_id), event.sequence, event.previous_hash, event.event_type,
        event.actor_id, event.entity_type, event.entity_id, event.description,
        event.metadata_json, timestamp.isoformat(),
    ]
    return hashlib.sha256(json.dumps(fields, sort_keys=True).encode()).hexdigest()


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

        if payload is not None:
            payload = json.loads(json.dumps(payload, default=str))

        last = (
            db.query(AuditEvent)
            .filter(AuditEvent.project_id == project_id, AuditEvent.sequence.isnot(None))
            .order_by(AuditEvent.sequence.desc())
            .first()
        )

        event = AuditEvent(
            project_id=project_id,
            event_type=event_type,
            actor_id=current_actor.get() or actor_id,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id is not None else None,
            description=description,
            metadata_json=payload,
            timestamp=datetime.now(timezone.utc),
        )
        event.sequence = last.sequence + 1 if last else 1
        event.previous_hash = last.entry_hash if last else None
        event.entry_hash = _entry_hash(event)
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

    @staticmethod
    def verify_chain(db: Session, project_id: uuid.UUID) -> dict:
        """
        Recompute every hash and report the first entry that does not match.
        Detects edited entries and entries removed from within the chain.
        """
        events = (
            db.query(AuditEvent)
            .filter(AuditEvent.project_id == project_id, AuditEvent.sequence.isnot(None))
            .order_by(AuditEvent.sequence.asc())
            .all()
        )
        previous = None
        for position, event in enumerate(events, start=1):
            if event.sequence != position or event.previous_hash != previous or event.entry_hash != _entry_hash(event):
                return {"intact": False, "checked": position - 1, "broken_at": position}
            previous = event.entry_hash
        return {"intact": True, "checked": len(events), "broken_at": None}
