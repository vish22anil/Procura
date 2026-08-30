"""
Typed exceptions for the Procura Document Ingestion & PDF Processing pipeline.
"""

class DocumentProcessingError(Exception):
    """Base exception for all document processing failures."""
    def __init__(self, message: str, details: dict = None):
        super().__init__(message)
        self.message = message
        self.details = details or {}


class CorruptPDFError(DocumentProcessingError):
    """Raised when PDF binary data is corrupt or cannot be parsed by standard stream decoders."""
    pass


class PasswordProtectedPDFError(DocumentProcessingError):
    """Raised when a PDF requires a decryption key or password to access contents."""
    pass


class EmptyPDFError(DocumentProcessingError):
    """Raised when a PDF file is 0 bytes or contains 0 document pages."""
    pass


class MalformedPDFError(DocumentProcessingError):
    """Raised when PDF structure fails header, cross-reference table, or trailer validation."""
    pass


class PageExtractionError(DocumentProcessingError):
    """Raised when a specific page fails layout analysis or text stream extraction."""
    def __init__(self, page_number: int, message: str, details: dict = None):
        full_msg = f"Failed to extract page {page_number}: {message}"
        super().__init__(full_msg, details)
        self.page_number = page_number


class OCRRequiredError(DocumentProcessingError):
    """Raised when document contains no extractable digital text and requires optical character recognition."""
    pass
