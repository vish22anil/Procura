import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.procurement import ProcurementProject
from app.schemas.procurement import ProcurementCreate, ProcurementUpdate
from app.services.audit_service import AuditService


class ProjectService:
    """
    Domain service for managing procurement projects and recording audit logs.
    """

    @staticmethod
    def create_project(
        db: Session,
        project_in: ProcurementCreate,
        actor_id: str = "system_user",
    ) -> ProcurementProject:
        project = ProcurementProject(
            name=project_in.name,
            description=project_in.description,
            category=project_in.category,
            budget=project_in.budget,
            currency=project_in.currency,
            deadline=project_in.deadline,
            evaluation_objective=project_in.evaluation_objective,
            status=project_in.status,
        )
        db.add(project)
        db.commit()
        db.refresh(project)

        # Log audit event
        AuditService.log_event(
            db=db,
            project_id=project.id,
            event_type="procurement_created",
            actor_id=actor_id,
            entity_type="project",
            entity_id=str(project.id),
            description=f"Created procurement project '{project.name}' in category '{project.category}'.",
        )

        return project

    @staticmethod
    def get_project(db: Session, project_id: uuid.UUID) -> Optional[ProcurementProject]:
        return db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()

    @staticmethod
    def list_projects(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
    ) -> List[ProcurementProject]:
        query = db.query(ProcurementProject)
        if status:
            query = query.filter(ProcurementProject.status == status)
        return query.order_by(ProcurementProject.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def update_project(
        db: Session,
        project: ProcurementProject,
        project_in: ProcurementUpdate,
        actor_id: str = "system_user",
    ) -> ProcurementProject:
        update_data = project_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(project, field, value)

        db.commit()
        db.refresh(project)
        return project

    @staticmethod
    def delete_project(db: Session, project_id: uuid.UUID) -> bool:
        project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
        if not project:
            return False
        db.delete(project)
        db.commit()
        return True
