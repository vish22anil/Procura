"""
Production PDF Parser implementation using pypdf and pdfplumber.
Performs deterministic binary validation, encryption check, metadata extraction,
layout segmentation, bounding box word capture, and tabular matrix extraction.
"""

import io
import time
import uuid
import hashlib
from pathlib import Path
from typing import BinaryIO, Union, Optional
from datetime import datetime, timezone

import pypdf
import pdfplumber

from app.intelligence.document.models import (
    Document,
    DocumentMetadata,
    Page,
    TextBlock,
    Table,
    BoundingBox,
)
from app.intelligence.document.exceptions import (
    CorruptPDFError,
    PasswordProtectedPDFError,
    EmptyPDFError,
    MalformedPDFError,
    PageExtractionError,
)


class PDFParser:
    """
    Deterministic layout-aware PDF parser without AI hallucinations or synthetic bounding boxes.
    """

    @classmethod
    def parse(
        cls,
        source: Union[str, Path, BinaryIO, bytes],
        filename: Optional[str] = None,
        document_id: Optional[uuid.UUID] = None,
    ) -> Document:
        """
        Parse a PDF binary or file path into a rich Document model.
        """
        started_at = datetime.now(timezone.utc)
        start_clock = time.perf_counter()

        # 1. Standardize binary stream and validate size
        if isinstance(source, (str, Path)):
            path = Path(source)
            if not path.exists():
                raise CorruptPDFError(f"Source file not found at path: '{path}'")
            filename = filename or path.name
            with open(path, "rb") as f:
                content = f.read()
        elif isinstance(source, bytes):
            content = source
            filename = filename or "document.pdf"
        elif hasattr(source, "read"):
            content = source.read()
            filename = filename or "document.pdf"
        else:
            raise MalformedPDFError("Invalid source type provided to PDF parser.")

        file_size = len(content)
        if file_size == 0:
            raise EmptyPDFError("Uploaded PDF file is completely empty (0 bytes).")

        # 2. Verify PDF Magic Byte Header
        if not content.startswith(b"%PDF"):
            raise MalformedPDFError("File failed magic byte header verification (does not start with %PDF).")

        # 3. Calculate Cryptographic SHA-256
        sha256_hash = hashlib.sha256(content).hexdigest()

        # 4. Extract PDF Metadata & Check Encryption via pypdf
        stream_pypdf = io.BytesIO(content)
        try:
            reader = pypdf.PdfReader(stream_pypdf)
        except Exception as e:
            raise CorruptPDFError(f"pypdf was unable to parse PDF stream: {str(e)}")

        if reader.is_encrypted:
            # Check if empty password decrypts standard open-access encrypted PDFs
            try:
                decrypted = reader.decrypt("")
                if decrypted == 0:
                    raise PasswordProtectedPDFError("PDF is password protected or encrypted with an unknown cipher.")
            except Exception:
                raise PasswordProtectedPDFError("PDF is password protected and cannot be read without authentication.")

        pypdf_meta = reader.metadata or {}
        pdf_version = None
        if hasattr(reader, "pdf_header"):
            pdf_version = reader.pdf_header

        metadata = DocumentMetadata(
            title=str(pypdf_meta.get("/Title")) if pypdf_meta.get("/Title") else None,
            author=str(pypdf_meta.get("/Author")) if pypdf_meta.get("/Author") else None,
            creator=str(pypdf_meta.get("/Creator")) if pypdf_meta.get("/Creator") else None,
            producer=str(pypdf_meta.get("/Producer")) if pypdf_meta.get("/Producer") else None,
            creation_date=str(pypdf_meta.get("/CreationDate")) if pypdf_meta.get("/CreationDate") else None,
            modification_date=str(pypdf_meta.get("/ModDate")) if pypdf_meta.get("/ModDate") else None,
            pdf_version=pdf_version,
            is_encrypted=reader.is_encrypted,
            raw_info={k: str(v) for k, v in pypdf_meta.items()} if pypdf_meta else {},
        )

        page_count = len(reader.pages)
        if page_count == 0:
            raise EmptyPDFError("PDF contains valid header structure but has 0 document pages.")

        # 5. Extract Layout-Aware Page Representation via pdfplumber
        stream_plumber = io.BytesIO(content)
        pages: List[Page] = []
        total_chars = 0
        total_words = 0
        pages_with_text = 0
        pages_ocr_required = 0
        total_tables = 0

        try:
            with pdfplumber.open(stream_plumber) as pdf:
                for idx, page in enumerate(pdf.pages, start=1):
                    try:
                        # Extract page text preserving reading order
                        raw_text = page.extract_text(layout=False) or ""
                        clean_text = raw_text.strip()

                        # Extract word-level text blocks with bounding geometry
                        text_blocks: List[TextBlock] = []
                        words = page.extract_words() or []
                        for w in words:
                            bbox = BoundingBox(
                                x1=float(w.get("x0", 0.0)),
                                y1=float(w.get("top", 0.0)),
                                x2=float(w.get("x1", 0.0)),
                                y2=float(w.get("bottom", 0.0)),
                            )
                            text_blocks.append(
                                TextBlock(
                                    text=w.get("text", ""),
                                    page_number=idx,
                                    bounding_box=bbox,
                                    extraction_method="pdfplumber_words",
                                )
                            )

                        # Extract tabular structures
                        tables: List[Table] = []
                        extracted_tables = page.extract_tables() or []
                        for t_data in extracted_tables:
                            if t_data and len(t_data) > 0:
                                max_cols = max((len(r) for r in t_data), default=0)
                                tables.append(
                                    Table(
                                        page_number=idx,
                                        rows=t_data,
                                        row_count=len(t_data),
                                        col_count=max_cols,
                                        bounding_box=None,
                                        extraction_method="pdfplumber_table",
                                    )
                                )

                        total_tables += len(tables)
                        char_count = len(clean_text)
                        word_count = len(clean_text.split()) if clean_text else 0
                        has_text = char_count >= 10  # Minimum digital text threshold

                        if has_text:
                            pages_with_text += 1
                            extraction_status = "extracted"
                        else:
                            pages_ocr_required += 1
                            extraction_status = "ocr_required"

                        total_chars += char_count
                        total_words += word_count

                        pages.append(
                            Page(
                                page_number=idx,
                                width=float(page.width),
                                height=float(page.height),
                                extracted_text=clean_text,
                                char_count=char_count,
                                word_count=word_count,
                                text_blocks=text_blocks,
                                tables=tables,
                                has_text=has_text,
                                extraction_status=extraction_status,
                                extraction_method="pdfplumber",
                                error_message=None,
                            )
                        )
                    except Exception as page_err:
                        # Resilient per-page error handling
                        pages_ocr_required += 1
                        pages.append(
                            Page(
                                page_number=idx,
                                width=float(getattr(page, "width", 612.0)),
                                height=float(getattr(page, "height", 792.0)),
                                extracted_text="",
                                char_count=0,
                                word_count=0,
                                text_blocks=[],
                                tables=[],
                                has_text=False,
                                extraction_status="failed",
                                extraction_method="pdfplumber",
                                error_message=str(page_err),
                            )
                        )
        except Exception as plumber_err:
            raise CorruptPDFError(f"pdfplumber failed during layout analysis: {str(plumber_err)}")

        # 6. Determine Aggregate Document Status
        has_scanned = pages_ocr_required > 0
        if pages_with_text == 0:
            doc_status = "ocr_required"
        else:
            doc_status = "extracted"

        completed_at = datetime.now(timezone.utc)
        duration_sec = round(time.perf_counter() - start_clock, 4)

        return Document(
            document_id=document_id,
            filename=filename,
            sha256_checksum=sha256_hash,
            file_size_bytes=file_size,
            metadata=metadata,
            page_count=page_count,
            pages=pages,
            total_characters=total_chars,
            total_words=total_words,
            pages_with_text_count=pages_with_text,
            pages_ocr_required_count=pages_ocr_required,
            tables_detected_count=total_tables,
            has_scanned_pages=has_scanned,
            processing_started_at=started_at,
            processing_completed_at=completed_at,
            processing_duration_seconds=duration_sec,
            status=doc_status,
            error_message=None,
        )
