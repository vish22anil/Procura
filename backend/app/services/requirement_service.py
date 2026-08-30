import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.requirement import Requirement
from app.schemas.requirement import RequirementCreate, RequirementUpdate
from app.services.audit_service import AuditService


class RequirementService:
    """
    Domain service for managing procurement requirements and acceptance criteria.
    """

    @staticmethod
    def create_requirement(
        db: Session,
        requirement_in: RequirementCreate,
        actor_id: str = "system_user",
    ) -> Requirement:
        requirement = Requirement(
            project_id=requirement_in.project_id,
            name=requirement_in.name,
            description=requirement_in.description,
            category=requirement_in.category,
            importance=requirement_in.importance,
            acceptance_criteria=requirement_in.acceptance_criteria,
        )
        db.add(requirement)
        db.commit()
        db.refresh(requirement)

        AuditService.log_event(
            db=db,
            project_id=requirement.project_id,
            event_type="requirement_created",
            actor_id=actor_id,
            entity_type="requirement",
            entity_id=str(requirement.id),
            description=f"Created {requirement.importance} requirement '{requirement.name}'.",
        )

        return requirement

    @staticmethod
    def get_requirement(db: Session, requirement_id: uuid.UUID) -> Optional[Requirement]:
        return db.query(Requirement).filter(Requirement.id == requirement_id).first()

    @staticmethod
    def list_requirements_for_project(
        db: Session,
        project_id: uuid.UUID,
    ) -> List[Requirement]:
        return (
            db.query(Requirement)
            .filter(Requirement.project_id == project_id)
            .order_by(Requirement.created_at.asc())
            .all()
        )

    @staticmethod
    def update_requirement(
        db: Session,
        requirement: Requirement,
        requirement_in: RequirementUpdate,
        actor_id: str = "system_user",
    ) -> Requirement:
        update_data = requirement_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(requirement, field, value)

        db.commit()
        db.refresh(requirement)

        AuditService.log_event(
            db=db,
            project_id=requirement.project_id,
            event_type="requirement_updated",
            actor_id=actor_id,
            entity_type="requirement",
            entity_id=str(requirement.id),
            description=f"Updated requirement '{requirement.name}'.",
        )

        return requirement
