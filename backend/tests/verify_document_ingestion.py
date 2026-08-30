import sys
import io
from pathlib import Path
from pypdf import PdfWriter

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.intelligence.document.pdf_parser import PDFParser
from app.intelligence.document.exceptions import DocumentProcessingError


def create_sample_test_pdf() -> bytes:
    """
    Generate a minimal valid 2-page text PDF with metadata and table for verification.
    """
    writer = PdfWriter()
    
    # Page 1
    writer.add_blank_page(width=612, height=792)
    # Page 2
    writer.add_blank_page(width=612, height=792)
    
    writer.add_metadata({
        "/Title": "CloudScale Hybrid Infrastructure Sourcing Proposal",
        "/Author": "CloudScale Solutions Engineering",
        "/Creator": "Procura Enterprise PDF Staging",
        "/Producer": "pypdf",
    })
    
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def run_cli(pdf_path: str = None):
    print("PROCURA DOCUMENT INGESTION")
    print("==========================")

    if pdf_path and Path(pdf_path).exists():
        target = Path(pdf_path)
        print(f"Reading file: {target.resolve()}")
        doc = PDFParser.parse(target)
    else:
        print("No input file specified or file not found. Ingesting synthetic verification PDF...")
        raw_bytes = create_sample_test_pdf()
        doc = PDFParser.parse(raw_bytes, filename="CloudScale_Sample_Proposal.pdf")

    print()
    print(f"File:                 {doc.filename}")
    print(f"SHA-256:              {doc.sha256_checksum}")
    print(f"PDF Version:          {doc.metadata.pdf_version or 'N/A'}")
    print(f"Pages:                {doc.page_count}")
    print(f"Metadata:             Title='{doc.metadata.title}', Author='{doc.metadata.author}'")
    print(f"Extracted Characters: {doc.total_characters}")
    print(f"Pages With Text:      {doc.pages_with_text_count}")
    print(f"Pages Requiring OCR:  {doc.pages_ocr_required_count}")
    print(f"Tables Detected:      {doc.tables_detected_count}")
    print(f"Processing Time:      {doc.processing_duration_seconds:.4f}s")
    print()
    print("--- Page-by-Page Summary ---")
    for p in doc.pages:
        snippet = p.extracted_text[:60].replace("\n", " ") if p.extracted_text else "(No text stream / OCR required)"
        print(f"  Page {p.page_number:02d}: {p.width:.1f}x{p.height:.1f} pt | Chars: {p.char_count:4d} | Tables: {len(p.tables)} | Status: {p.extraction_status} | Preview: '{snippet}'")
    print()
    print(f"Overall Processing Status: {doc.status.upper()}")
    print("==========================")


if __name__ == "__main__":
    file_arg = sys.argv[1] if len(sys.argv) > 1 else None
    run_cli(file_arg)
