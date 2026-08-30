import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.vendor import Vendor
from app.schemas.vendor import VendorCreate, VendorUpdate
from app.services.audit_service import AuditService


class VendorService:
    """
    Domain service for managing suppliers and vendor participation.
    """

    @staticmethod
    def create_vendor(
        db: Session,
        vendor_in: VendorCreate,
        actor_id: str = "system_user",
    ) -> Vendor:
        vendor = Vendor(
            project_id=vendor_in.project_id,
            name=vendor_in.name,
            contact_person=vendor_in.contact_person,
            email=vendor_in.email,
            phone=vendor_in.phone,
            website=vendor_in.website,
            description=vendor_in.description,
            proposal_status=vendor_in.proposal_status,
        )
        db.add(vendor)
        db.commit()
        db.refresh(vendor)

        AuditService.log_event(
            db=db,
            project_id=vendor.project_id,
            event_type="vendor_created",
            actor_id=actor_id,
            entity_type="vendor",
            entity_id=str(vendor.id),
            description=f"Registered supplier '{vendor.name}'.",
        )

        return vendor

    @staticmethod
    def get_vendor(db: Session, vendor_id: uuid.UUID) -> Optional[Vendor]:
        return db.query(Vendor).filter(Vendor.id == vendor_id).first()

    @staticmethod
    def list_vendors_for_project(
        db: Session,
        project_id: uuid.UUID,
    ) -> List[Vendor]:
        return (
            db.query(Vendor)
            .filter(Vendor.project_id == project_id)
            .order_by(Vendor.name.asc())
            .all()
        )

    @staticmethod
    def update_vendor(
        db: Session,
        vendor: Vendor,
        vendor_in: VendorUpdate,
    ) -> Vendor:
        update_data = vendor_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(vendor, field, value)

        db.commit()
        db.refresh(vendor)
        return vendor
