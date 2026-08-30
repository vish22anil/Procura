# Proposal Documents & Ingestion API

## Overview
The Proposal API handles multipart ingestion, PDF binary signature verification, size limit enforcement (25 MB), SHA-256 cryptographic provenance hashing, automatic document layout parsing, deterministic clause segmentation, quantitative fact extraction, and document streaming for vendor proposal PDFs.

---

### 1. Upload Proposal Document (Auto-Processed)

- **Endpoint**: `POST /api/v1/procurements/{project_id}/proposals`
- **Content-Type**: `multipart/form-data`
- **Description**: Upload a vendor proposal PDF. Automatically executes the complete document intelligence pipeline:
  1. Validates `%PDF` binary header, extension, and 25MB size limit.
  2. Computes cryptographic SHA-256 digest.
  3. Safely stores the file in local storage via `StorageService`.
  4. Parses page layout, text streams, and tables via `DocumentIngestionService` into `document_pages`.
  5. Deterministically segments clauses and extracts grounded procurement facts via `ClauseExtractionService`.
  6. Emits canonical audit events (`proposal_uploaded`, `proposal_processing_started`, `proposal_document_extracted`, `proposal_processed`).
- **Parameters**:
  - `vendor_id` (*UUID*, form field, required): Registered vendor identifier (must belong to `project_id`).
  - `file` (*Binary File*, form field, required): PDF document (max 25 MB).
  - `notes` (*string*, form field, optional): Optional submission notes or transmission details.

#### Response (`HTTP 201 Created`)
```json
{
  "id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "original_filename": "CloudScale_SIEM_Proposal_v2.pdf",
  "stored_filename": "storage/proposals/91c28f11-2091-49ea-8066-e89a24bb09a1.pdf",
  "file_size": 4194304,
  "mime_type": "application/pdf",
  "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "processing_status": "extracted",
  "page_count": 12,
  "extracted_text_length": 24580,
  "extraction_method": "pypdf+pdfplumber",
  "notes": "Official response to Section 4 SLA requirements",
  "uploaded_at": "2026-08-29T12:15:00Z",
  "updated_at": "2026-08-29T12:15:05Z"
}
```

---

### 2. Process / Reprocess Proposal Document

- **Endpoint**: `POST /api/v1/procurements/{project_id}/proposals/{proposal_id}/process`
- **Description**: Explicitly re-run the automatic document ingestion, clause segmentation, and fact extraction pipeline for a proposal (e.g. following a transient error or updated rules). Idempotently cleans up previous page and fact representations before re-extraction.

#### Response (`HTTP 200 OK`)
```json
{
  "id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
  "original_filename": "CloudScale_SIEM_Proposal_v2.pdf",
  "processing_status": "extracted",
  "page_count": 12,
  "extracted_text_length": 24580
}
```

---

### 3. List Proposals for Project

- **Endpoint**: `GET /api/v1/procurements/{project_id}/proposals`
- **Description**: Retrieve all proposal documents staged for evaluation under a project.

---

### 4. Get Proposal Detail

- **Endpoint**: `GET /api/v1/proposals/{proposal_id}`
- **Description**: Direct proposal metadata retrieval by identifier.

---

### 5. Download / Stream Original Document

- **Endpoint**: `GET /api/v1/procurements/{project_id}/proposals/{proposal_id}/document`
- **Description**: Securely stream/download the original uploaded PDF. Prevents internal directory exposure and verifies project ownership.
