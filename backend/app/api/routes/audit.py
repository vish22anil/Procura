import csv
import io
import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.audit import AuditEvent
from app.schemas.audit import AuditEventResponse
from app.services.project_service import ProjectService
from app.services.audit_service import AuditService

router = APIRouter()


@router.get(
    "/procurements/{project_id}/audit",
    response_model=List[AuditEventResponse],
    summary="Get Project Audit Timeline",
)
def get_project_audit_timeline(
    project_id: uuid.UUID,
    event_type: Optional[str] = Query(None, description="Filter by canonical event type"),
    limit: int = Query(100, ge=1, le=500, description="Maximum events to return"),
    skip: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    """
    Retrieve ordered chronological audit events and provenance records for a procurement project.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    query = db.query(AuditEvent).filter(AuditEvent.project_id == project_id)
    if event_type:
        query = query.filter(AuditEvent.event_type == event_type)

    events = query.order_by(AuditEvent.timestamp.desc()).offset(skip).limit(limit).all()
    return events


@router.get(
    "/procurements/{project_id}/audit/export",
    summary="Export Project Audit Trail (CSV or JSON)",
)
def export_project_audit_trail(
    project_id: uuid.UUID,
    export_format: str = Query("csv", alias="format", description="csv or json"),
    db: Session = Depends(get_db),
):
    """
    Export immutable audit events and tamper-evident provenance logs in CSV or JSON format.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    events = (
        db.query(AuditEvent)
        .filter(AuditEvent.project_id == project_id)
        .order_by(AuditEvent.timestamp.asc())
        .all()
    )

    if export_format.lower() == "json":
        json_data = [
            {
                "event_id": str(e.id),
                "timestamp": e.timestamp.isoformat(),
                "event_type": e.event_type,
                "actor_id": e.actor_id,
                "project_id": str(e.project_id),
                "entity_type": e.entity_type,
                "entity_id": str(e.entity_id) if e.entity_id else None,
                "description": e.description,
                "metadata": e.metadata_json,
            }
            for e in events
        ]
        return Response(
            content=json.dumps(json_data, indent=2),
            media_type="application/json",
            headers={"Content-Disposition": f"attachment; filename=audit_trail_{project_id}.json"},
        )

    # Default: CSV format
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "event_id",
        "timestamp",
        "event_type",
        "actor_id",
        "project_id",
        "entity_type",
        "entity_id",
        "description",
        "metadata",
    ])

    for e in events:
        writer.writerow([
            str(e.id),
            e.timestamp.isoformat(),
            e.event_type,
            e.actor_id,
            str(e.project_id),
            e.entity_type,
            str(e.entity_id) if e.entity_id else "",
            e.description,
            json.dumps(e.metadata_json) if e.metadata_json else "",
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=audit_trail_{project_id}.csv"},
    )


@router.get("/procurements/{project_id}/audit/verify", summary="Check the audit hash chain")
def verify_audit_chain(project_id: uuid.UUID, db: Session = Depends(get_db)):
    if not ProjectService.get_project(db=db, project_id=project_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return AuditService.verify_chain(db, project_id)
