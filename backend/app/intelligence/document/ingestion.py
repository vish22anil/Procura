"""
Document Ingestion pipeline component.
Validates binary streams, manages storage references, and executes deterministic parsing.
"""

from pathlib import Path
from typing import BinaryIO, Union, Optional
import uuid

from app.intelligence.document.models import Document
from app.intelligence.document.pdf_parser import PDFParser
from app.intelligence.document.exceptions import DocumentProcessingError


class DocumentIngestor:
    """
    Ingests and parses document binaries into typed page-level representations.
    """

    @classmethod
    def ingest_file(
        cls,
        file_path: Union[str, Path],
        filename: Optional[str] = None,
        document_id: Optional[uuid.UUID] = None,
    ) -> Document:
        """
        Ingest a local PDF document file from storage path.
        """
        path = Path(file_path)
        return PDFParser.parse(
            source=path,
            filename=filename or path.name,
            document_id=document_id,
        )

    @classmethod
    def ingest_bytes(
        cls,
        data: bytes,
        filename: str,
        document_id: Optional[uuid.UUID] = None,
    ) -> Document:
        """
        Ingest raw in-memory PDF bytes.
        """
        return PDFParser.parse(
            source=data,
            filename=filename,
            document_id=document_id,
        )
