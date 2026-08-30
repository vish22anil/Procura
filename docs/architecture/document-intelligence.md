# Document Intelligence & Ingestion Pipeline Architecture

## 1. Overview
The Procura Document Intelligence engine is responsible for transforming unstructured, heterogeneous vendor proposal documents (technical bids, pricing schedules, SLA annexures, compliance attestations) into structured, verifiable, and evidence-grounded representations.

A core tenet of the Procura architecture is the strict separation between **Deterministic Processing** (provable binary and layout operations) and **AI Reasoning** (semantic analysis and evaluation).

---

## 2. End-to-End Document Pipeline

```mermaid
flowchart TD
    A[Vendor PDF Upload] --> B[Binary & Magic Byte Verification]
    B --> C[Cryptographic SHA-256 Checksum]
    C --> D[PDF Header & Metadata Extraction]
    D --> E[Page Geometry & Dimension Analysis]
    E --> F[Layout-Aware Text & Word Extraction]
    F --> G{Machine-Readable Text Present?}
    G -- Yes --> H[Deterministic Table & Structure Matrix]
    G -- No --> I[OCR Fallback Pipeline]
    H --> J[Page-Level DB Provenance Persistence]
    I --> J
    J --> K[Clause & Fact Extraction Engine]
    K --> L[Vector Bounding Box Evidence Grounding]
    L --> M[Multi-Criteria Requirement Matching]
    M --> N[Interactive Human Review & Verification]
```

---

## 3. Separation of Responsibilities

### A. Deterministic Processing Layer (Foundational — Phase 2.3A)
The deterministic pipeline executes with **zero hallucinations**, **no LLM generation**, and **100% mathematical reproducibility**:
1. **Binary Magic Bytes Validation**: Verifies file streams against the standard `%PDF` binary header format.
2. **Cryptographic Checksumming**: Computes SHA-256 binary digests from raw bytes to guarantee document immutability across evaluation rounds.
3. **Geometry & Layout Analysis**: Measures exact physical dimensions (points: `width`, `height`) for every page using `pdfplumber` and `pypdf`.
4. **Word Coordinate Mapping**: Extracts word-level bounding boxes `[x1, y1, x2, y2]` based on actual typographic bounding boxes.
5. **Tabular Structure Detection**: Parses cell matrices, column counts, and row counts directly from PDF vector lines and text grids.
6. **Provenance Isolation**: Persists each page into the relational `document_pages` table linked to parent `proposals` and `projects`.

### B. AI Reasoning & Semantic Layer (Future Milestones)
Once deterministic page representations are persisted, downstream AI modules operate exclusively on verified document blocks:
1. **Clause & Fact Extraction**: Identifies specific pricing tiers, warranty commitments, indemnity clauses, and termination terms.
2. **Evidence Grounding**: Links every extracted fact to an immutable `EvidenceReference` citing exact `proposal_id`, `page_number`, and `bounding_box`.
3. **Requirement Compliance Auditing**: Compares extracted vendor commitments against mandatory RFP criteria.
4. **Human Review Dispatch**: Presents visual PDF overlays allowing human procurement officers to accept, reject, or request clarification before any official decision is recorded.

---

## 4. Processing Lifecycle States

| Status | Meaning | Next Available Transition |
| :--- | :--- | :--- |
| `uploaded` | Binary uploaded and SHA-256 registered | `processing` |
| `processing`| Active layout extraction and table parsing | `extracted`, `ocr_required`, `failed` |
| `extracted` | Digital text and tabular data parsed and persisted | `analyzed` (downstream fact extraction) |
| `ocr_required`| Scanned/image-only PDF lacking digital text streams | `ocr_processing` (OCR fallback) |
| `failed` | Corrupt stream, password lock, or parse error | Re-upload or manual inspection |

---

## 5. Provenance & Relational Schema

```mermaid
erDiagram
    PROJECTS ||--o{ PROPOSALS : contains
    PROPOSALS ||--o{ DOCUMENT_PAGES : has_pages
    PROPOSALS ||--o{ PROPOSAL_FINDINGS : extracts
    PROPOSAL_FINDINGS ||--o{ EVIDENCE_REFERENCES : cites
    DOCUMENT_PAGES ||--o{ EVIDENCE_REFERENCES : grounds
```

- **`proposals` table**: Retains binary storage path, `checksum_sha256`, `page_count`, `extracted_text_length`, `processing_started_at`, `processing_completed_at`, `extraction_method`, and header metadata JSON.
- **`document_pages` table**: Retains physical dimensions (`width`, `height`), `extracted_text`, `char_count`, `word_count`, `has_text`, `tables_count`, `tables_json`, `text_blocks_json`, and `extraction_status`.
- **`audit_events` table**: Immutably records `proposal_processing_started`, `proposal_document_extracted`, and `proposal_processing_failed`.
