"""
Typed exceptions for Clause Segmentation and Fact Extraction.
"""

from app.intelligence.document.exceptions import DocumentProcessingError


class ClauseExtractionError(DocumentProcessingError):
    """Base exception for failures in clause segmentation and fact extraction."""
    pass


class SegmenterError(ClauseExtractionError):
    """Raised when text segmentation or heading parsing fails."""
    pass


class FactExtractionError(ClauseExtractionError):
    """Raised when rule pattern extraction or normalization encounters an unrecoverable failure."""
    pass


class UnprocessedDocumentError(ClauseExtractionError):
    """Raised when attempting clause extraction on a proposal whose document pages have not been ingested."""
    pass
