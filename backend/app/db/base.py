# Import Base and all domain models here for Alembic target_metadata discovery
from app.models.base import Base  # noqa: F401
from app.models.procurement import ProcurementProject  # noqa: F401
from app.models.requirement import Requirement  # noqa: F401
from app.models.vendor import Vendor  # noqa: F401
from app.models.proposal import Proposal  # noqa: F401
from app.models.document_page import DocumentPage  # noqa: F401
from app.models.clause import Clause  # noqa: F401
from app.models.fact import ProcurementFact  # noqa: F401
from app.models.finding import ProposalFinding  # noqa: F401
from app.models.evidence import EvidenceReference  # noqa: F401
from app.models.review import ReviewAction  # noqa: F401
from app.models.clarification import ClarificationRequest  # noqa: F401
from app.models.audit import AuditEvent  # noqa: F401
from app.models.requirement_evaluation import RequirementEvaluation  # noqa: F401
from app.models.vendor_evaluation import VendorEvaluation  # noqa: F401
from app.models.risk_finding import RiskFinding  # noqa: F401
