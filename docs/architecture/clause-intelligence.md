# Clause Segmentation & Deterministic Fact Intelligence Architecture

## 1. Executive Overview
The Clause Segmentation & Fact Extraction engine represents the second stage of Procura's document intelligence pipeline. It operates directly upon persisted `DocumentPage` entities to identify procurement-relevant contract clauses and extract quantitative business facts (pricing, SLAs, payment terms, warranties, termination periods) using **100% deterministic, auditable rules**.

```
PDF Document
     ↓
Deterministic Document Ingestion (Phase 2.3A)
     ↓
Document Pages (Text Streams + Typography Blocks + Tables)
     ↓
Clause Segmentation (Phase 2.3B)
     ↓
Deterministic Fact Extraction (Phase 2.3B)
     ↓
Vector & Coordinate Evidence Grounding (Phase 2.3B)
     ↓
[Future] AI Reasoning & Semantic Requirement Matching
     ↓
Human Review & Verification Workspace
     ↓
Executive Procurement Decision
```

---

## 2. Why AI Is Intentionally NOT Used for Fact Extraction

Enterprise procurement decisions govern millions of dollars in capital allocation, regulatory commitments, and operational risk. Conventional LLM-first approaches suffer from:
1. **Arithmetic & Quantity Hallucinations**: LLMs frequently distort complex currency figures (e.g. confusing ₹24 lakh with $2.4M or dropping zeroes).
2. **Citation Drift**: Black-box generative models struggle to ground facts to exact physical bounding box coordinates on PDF pages.
3. **Non-Determinism**: Running the same prompt twice can yield contradictory numbers, violating regulatory audit compliance.

Procura enforces strict **Observable Data Grounding**:
- **Facts** are extracted using deterministic regular expressions and verified against layout typography blocks.
- **AI/LLM layers** are restricted to downstream high-level reasoning, semantic synthesis, and requirement gap analysis across verified facts.

---

## 3. Clause Categories & Recognition

The segmenter breaks page text streams into distinct clause units and categorizes them using heading patterns and keyword matchers:

| Category | Typical Scope | Sample Headings / Triggers |
| :--- | :--- | :--- |
| `pricing` | Total cost, unit licenses, maintenance fees | "Commercial Proposal", "Pricing Schedule", "Fee Schedule" |
| `payment_terms` | Billing milestones, credit days, upfront payments | "Payment Terms", "Net 30 Days", "Invoicing Schedule" |
| `sla` | Availability percentages, incident response times | "Service Level Agreement", "99.9% Uptime", "Response Time" |
| `support` | Support tiers, helpdesk coverage, incident tiers | "Support & Maintenance", "24x7 Support", "Helpdesk" |
| `warranty` | Hardware/software guarantee durations | "Warranty", "3 Years Warranty", "Defect Liability" |
| `implementation`| Delivery milestones, deployment timelines | "Implementation Timeline", "Deployment Schedule", "8 Weeks" |
| `security` | Encryption, SOC 2, ISO certifications | "Security & Data Protection", "SOC 2 Type II", "AES-256" |
| `compliance` | GDPR, statutory audits, regulatory certifications | "Regulatory Compliance", "Audit Rights", "Statutory" |
| `liability` | Aggregate liability caps, indemnification | "Limitation of Liability", "Indemnification", "Damages" |
| `termination` | Notice periods, termination for convenience | "Termination Clause", "60 Days Written Notice", "Exit Terms" |
| `renewal` | Automatic renewals, extension periods | "Term & Renewal", "Auto-Renewal for 12 Months" |
| `contract_terms`| Scope of work, effective dates, master agreement | "Scope of Work", "General Terms", "Term of Agreement" |
| `other` | Unclassified operational clauses | General provisions |

---

## 4. Transparent Rule Registry

All fact extraction rules are registered in a centralized catalogue (`patterns.py`):

- `RULE-PRICE-001` / `RULE-PRICE-002`: Multi-currency extraction (INR ₹ / USD $ / EUR € / GBP £) with Indian (`lakh`, `crore`) and Western (`million`, `billion`, `k`) numeral normalization.
- `RULE-CONTRACT-001` / `RULE-CONTRACT-002`: Contract duration normalized into standard integer months.
- `RULE-SLA-001` / `RULE-SLA-002`: Uptime availability percentages and response time hours.
- `RULE-IMPL-001` / `RULE-IMPL-002`: Deployment durations normalized into integer days.
- `RULE-PAYMENT-001` - `RULE-PAYMENT-003`: Upfront percentages, credit days, and billing cycles.
- `RULE-WARRANTY-001` / `RULE-WARRANTY-002`: Warranty periods in months.
- `RULE-SUPPORT-001`: Coverage hours (`24x7`, `8x5`, `business-hours`).
- `RULE-RENEWAL-001` / `RULE-RENEWAL-002`: Auto-renewal terms.
- `RULE-TERMINATION-001` / `RULE-TERMINATION-002`: Notice period durations in days.
- `RULE-TABLE-PRICE-001`: Tabular line-item pricing parsed from PDF table structures.

---

## 5. Evidence Grounding & Bounding Geometry

Every extracted clause and fact retains an immutable citation:
1. `document_id`: Parent proposal UUID.
2. `document_page_id`: Source DocumentPage UUID.
3. `page_number`: 1-indexed document page.
4. `quoted_text`: Verbatim text string matched in source document.
5. `bounding_box`: Exact physical points coordinates `[x1, y1, x2, y2]` matched against word-level typography blocks.
6. `rule_id`: Transparent rule code responsible for extraction.

If typographic coordinates are absent on a specific page, the engine explicitly sets `bounding_box = null` and reports `"Evidence coordinates unavailable"`.

---

## 6. Relational Persistence Schema

```mermaid
erDiagram
    PROPOSALS ||--o{ DOCUMENT_PAGES : contains
    DOCUMENT_PAGES ||--o{ CLAUSES : segments
    CLAUSES ||--o{ PROCUREMENT_FACTS : extracts
```

- **`clauses`**: Relational table storing segmented sections, categories, confidence scores, and raw/normalized texts.
- **`procurement_facts`**: Relational table storing atomic facts, normalized parameter JSON objects, and exact evidence references.
- **`audit_events`**: Dispatches `clause_segmentation_started`, `clause_segmentation_completed`, `fact_extraction_started`, and `fact_extraction_completed`.
