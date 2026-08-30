"""
Evaluation and Multi-Vendor Comparison Intelligence Package.
"""

from app.intelligence.evaluation.exceptions import (
    EvaluationError,
    MatcherError,
    NormalizationError,
    ScoringError,
    RiskEngineError,
)
from app.intelligence.evaluation.models import (
    MatchStatus,
    EvaluationOperator,
    RequirementImportance,
    RiskSeverity,
    RequirementMatchResult,
    RiskFindingModel,
    DimensionScoreModel,
    VendorEvaluationModel,
    MultiVendorComparisonMatrix,
)
from app.intelligence.evaluation.normalization import Normalizer
from app.intelligence.evaluation.matcher import RequirementMatcher
from app.intelligence.evaluation.risk_engine import RiskEngine
from app.intelligence.evaluation.scoring import ScoringEngine
from app.intelligence.evaluation.service import EvaluationService

__all__ = [
    "EvaluationError",
    "MatcherError",
    "NormalizationError",
    "ScoringError",
    "RiskEngineError",
    "MatchStatus",
    "EvaluationOperator",
    "RequirementImportance",
    "RiskSeverity",
    "RequirementMatchResult",
    "RiskFindingModel",
    "DimensionScoreModel",
    "VendorEvaluationModel",
    "MultiVendorComparisonMatrix",
    "Normalizer",
    "RequirementMatcher",
    "RiskEngine",
    "ScoringEngine",
    "EvaluationService",
]
