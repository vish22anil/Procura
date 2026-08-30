"""
Internal Document Ingestion & Representation Models.
Preserves page geometry, layout blocks, tabular data, and provenance metadata.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional
import uuid
from pydantic import BaseModel, ConfigDict, Field


class BoundingBox(BaseModel):
    """
    Normalized or absolute vector bounding coordinates [x1, y1, x2, y2].
    Origin (0, 0) is top-left or bottom-left depending on parser coordinate system.
    """
    model_config = ConfigDict(from_attributes=True)

    x1: float = Field(..., description="Left coordinate")
    y1: float = Field(..., description="Top coordinate")
    x2: float = Field(..., description="Right coordinate")
    y2: float = Field(..., description="Bottom coordinate")


class DocumentMetadata(BaseModel):
    """
    Standard PDF document metadata dictionary extracted from file stream header.
    """
    model_config = ConfigDict(from_attributes=True)

    title: Optional[str] = Field(None, description="Document title from PDF dictionary")
    author: Optional[str] = Field(None, description="Author identifier")
    creator: Optional[str] = Field(None, description="Creating application")
    producer: Optional[str] = Field(None, description="PDF producer engine")
    creation_date: Optional[str] = Field(None, description="Creation timestamp")
    modification_date: Optional[str] = Field(None, description="Last modification timestamp")
    pdf_version: Optional[str] = Field(None, description="PDF specification format version")
    is_encrypted: bool = Field(False, description="Whether document stream was encrypted")
    raw_info: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Raw dictionary metadata")


class TextBlock(BaseModel):
    """
    Extracted block of text with grounding coordinates and page reference.
    """
    model_config = ConfigDict(from_attributes=True)

    text: str = Field(..., description="Extracted textual content")
    page_number: int = Field(..., ge=1, description="1-indexed page number")
    bounding_box: Optional[BoundingBox] = Field(None, description="Geometry coordinates if available")
    extraction_method: str = Field("pdfplumber_layout", description="Parser engine method used")


class Table(BaseModel):
    """
    Structured 2D matrix of extracted table cells with page citation.
    """
    model_config = ConfigDict(from_attributes=True)

    page_number: int = Field(..., ge=1, description="1-indexed page number")
    rows: List[List[Optional[str]]] = Field(default_factory=list, description="2D cell matrix")
    row_count: int = Field(0, description="Total table rows")
    col_count: int = Field(0, description="Maximum columns per row")
    bounding_box: Optional[BoundingBox] = Field(None, description="Table boundary geometry")
    extraction_method: str = Field("pdfplumber_table", description="Table parser method")


class Page(BaseModel):
    """
    Page-level document representation preserving dimensions, raw text, and detected structures.
    """
    model_config = ConfigDict(from_attributes=True)

    page_number: int = Field(..., ge=1, description="1-indexed page number")
    width: float = Field(..., description="Page width in points (72 points = 1 inch)")
    height: float = Field(..., description="Page height in points")
    extracted_text: str = Field("", description="Complete page-level text stream")
    char_count: int = Field(0, description="Total characters extracted")
    word_count: int = Field(0, description="Total words extracted")
    text_blocks: List[TextBlock] = Field(default_factory=list, description="Segmented text blocks with coordinates")
    tables: List[Table] = Field(default_factory=list, description="Extracted tabular structures")
    has_text: bool = Field(True, description="True if machine-readable digital text is present")
    extraction_status: str = Field("extracted", description="'extracted', 'ocr_required', or 'failed'")
    extraction_method: str = Field("pdfplumber", description="Parser method applied")
    error_message: Optional[str] = Field(None, description="Page extraction error details if failed")


class Document(BaseModel):
    """
    Complete structured document representation containing all pages and extraction metrics.
    """
    model_config = ConfigDict(from_attributes=True)

    document_id: Optional[uuid.UUID] = Field(None, description="Linked proposal UUID if persisted")
    filename: str = Field(..., description="Source document filename")
    sha256_checksum: str = Field(..., min_length=64, max_length=64, description="Cryptographic binary checksum")
    file_size_bytes: int = Field(..., ge=0, description="Binary file size in bytes")
    metadata: DocumentMetadata = Field(..., description="Header metadata attributes")
    page_count: int = Field(..., ge=0, description="Total pages in document")
    pages: List[Page] = Field(default_factory=list, description="Ordered page representations")
    total_characters: int = Field(0, description="Sum of characters across all pages")
    total_words: int = Field(0, description="Sum of words across all pages")
    pages_with_text_count: int = Field(0, description="Count of pages containing digital text")
    pages_ocr_required_count: int = Field(0, description="Count of pages lacking digital text")
    tables_detected_count: int = Field(0, description="Total tables detected across document")
    has_scanned_pages: bool = Field(False, description="True if any page requires OCR fallback")
    processing_started_at: datetime = Field(..., description="UTC start timestamp")
    processing_completed_at: datetime = Field(..., description="UTC completion timestamp")
    processing_duration_seconds: float = Field(0.0, description="Total elapsed processing seconds")
    status: str = Field("extracted", description="'extracted', 'ocr_required', or 'failed'")
    error_message: Optional[str] = Field(None, description="Document-level failure message if any")
