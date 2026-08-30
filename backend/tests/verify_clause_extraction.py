import sys
import uuid
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.models.document_page import DocumentPage
from app.intelligence.document.clauses.segmenter import ClauseSegmenter
from app.intelligence.document.clauses.fact_extractor import FactExtractor


def run_clause_cli():
    print("PROCURA CLAUSE EXTRACTION")
    print("=========================")

    proposal_id = uuid.uuid4()
    proposal_name = "CloudScale Sample Proposal"

    # Synthetic DocumentPages for demonstration
    page1 = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Commercial Proposal
        The total enterprise subscription price is INR 24,00,000 per annum.
        Initial deployment fee is USD 15,000 one-time.
        Contract period is 3 years from the effective commencement date.
        Payment terms: 50% upfront upon signing, and balance Net 30 days.
        """,
        text_blocks_json=[
            {"text": "commercial", "bounding_box": {"x1": 54.0, "y1": 72.0, "x2": 140.0, "y2": 86.0}},
            {"text": "proposal", "bounding_box": {"x1": 145.0, "y1": 72.0, "x2": 210.0, "y2": 86.0}},
            {"text": "inr", "bounding_box": {"x1": 54.0, "y1": 108.0, "x2": 78.0, "y2": 120.0}},
            {"text": "24,00,000", "bounding_box": {"x1": 82.0, "y1": 108.0, "x2": 150.0, "y2": 120.0}},
        ],
    )

    page2 = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=2,
        width=612.0,
        height=792.0,
        extracted_text="""
        Service Level Agreement
        CloudScale commits to 99.95% monthly availability across all production APIs.
        Incident response time is guaranteed within 1 hour for P1 issues.

        Support & Maintenance
        24x7 support coverage is included with unlimited ticketing.
        Hardware appliances carry 3 years comprehensive warranty.

        Termination Clause
        Either party may terminate this agreement with 60 days written notice.
        """,
        text_blocks_json=[
            {"text": "service", "bounding_box": {"x1": 54.0, "y1": 72.0, "x2": 110.0, "y2": 86.0}},
            {"text": "level", "bounding_box": {"x1": 115.0, "y1": 72.0, "x2": 155.0, "y2": 86.0}},
            {"text": "agreement", "bounding_box": {"x1": 160.0, "y1": 72.0, "x2": 240.0, "y2": 86.0}},
            {"text": "99.95%", "bounding_box": {"x1": 180.0, "y1": 108.0, "x2": 230.0, "y2": 120.0}},
        ],
    )

    document_pages = [page1, page2]

    # 1. Segment Clauses
    clauses = ClauseSegmenter.segment_pages(document_pages, proposal_id)

    # 2. Extract Facts
    facts = FactExtractor.extract_facts_from_clauses(clauses, document_pages)

    print()
    print(f"Proposal:          {proposal_name}")
    print(f"Pages:             {len(document_pages)}")
    print(f"Clauses detected:  {len(clauses)}")
    print(f"Facts extracted:   {len(facts)}")
    print()

    for idx, c in enumerate(clauses, start=1):
        print("---------------------------------")
        print(f"CLAUSE #{idx}")
        print(f"Category: {c.category}")
        print(f"Title:    {c.title}")
        print(f"Page:     {c.evidence_reference.page_number}")
        print(f"Rule:     {c.evidence_reference.rule_id or 'CLAUSE-SEG-001'}")
        print()
        print(f"Text:\n{c.normalized_text[:160]}...")
        print()

        clause_facts = [f for f in facts if f.clause_id == c.id]
        if clause_facts:
            print("Facts:")
            for f in clause_facts:
                val_repr = f.normalized_value
                print(f"  - [{f.fact_type.upper()}] {f.raw_value} -> {val_repr} (Rule: {f.rule_id})")
            print()

        print("Evidence:")
        print(f"  Page {c.evidence_reference.page_number}")
        if c.evidence_reference.bounding_box:
            b = c.evidence_reference.bounding_box
            print(f"  Bounding Box: [{b.x1:.1f}, {b.y1:.1f}, {b.x2:.1f}, {b.y2:.1f}] pt")
        else:
            print(f"  Bounding Box: {c.evidence_reference.coordinate_status}")
        print()

    print("---------------------------------")
    print("Extraction completed successfully.")
    print("=========================")


if __name__ == "__main__":
    run_clause_cli()
