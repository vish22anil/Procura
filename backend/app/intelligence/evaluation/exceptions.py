"""
Exceptions for Requirement Matching and Evaluation Engine.
"""


class EvaluationError(Exception):
    """Base exception for evaluation engine errors."""
    pass


class MatcherError(EvaluationError):
    """Exception raised during requirement-to-fact matching."""
    pass


class NormalizationError(EvaluationError):
    """Exception raised during unit or criteria normalization."""
    pass


class ScoringError(EvaluationError):
    """Exception raised during scoring or ranking calculation."""
    pass


class RiskEngineError(EvaluationError):
    """Exception raised during deterministic risk rule evaluation."""
    pass
