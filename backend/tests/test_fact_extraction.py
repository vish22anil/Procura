import uuid
import pytest
from app.models.document_page import DocumentPage
from app.intelligence.document.clauses.segmenter import ClauseSegmenter
from app.intelligence.document.clauses.fact_extractor import FactExtractor


def test_price_fact_extraction_and_currency_normalization():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Commercial Terms:
        Total solution cost is ₹24,00,000 per annum.
        Additional node licensing is $15,000 one-time.
        APAC enterprise support package is 24 lakh INR.
        """,
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    facts = FactExtractor.extract_facts_from_clauses(clauses, [page])

    price_facts = [f for f in facts if f.fact_type == "price"]
    assert len(price_facts) >= 2

    # Check ₹24,00,000 INR
    inr_fact = next(f for f in price_facts if f.currency == "INR")
    assert inr_fact.normalized_value["amount"] == 2400000.0
    assert inr_fact.rule_id in ("RULE-PRICE-001", "RULE-PRICE-002")

    # Check $15,000 USD
    usd_fact = next(f for f in price_facts if f.currency == "USD")
    assert usd_fact.normalized_value["amount"] == 15000.0
    assert usd_fact.normalized_value["frequency"] == "one_time"


def test_contract_duration_and_sla_facts():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Scope & SLA:
        The contract period is 3 years from effective date.
        System guarantees 99.9% uptime monthly.
        P1 incident response time within 2 hours.
        Implementation completed within 8 weeks.
        """,
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    facts = FactExtractor.extract_facts_from_clauses(clauses, [page])

    # Contract Duration (3 years -> 36 months)
    dur_fact = next((f for f in facts if f.fact_type == "contract_duration"), None)
    assert dur_fact is not None
    assert dur_fact.normalized_value["normalized_months"] == 36
    assert dur_fact.rule_id == "RULE-CONTRACT-001"

    # SLA (99.9%)
    sla_fact = next((f for f in facts if f.fact_type == "sla"), None)
    assert sla_fact is not None
    assert sla_fact.normalized_value["value"] == 99.9

    # Response Time (2 hours)
    resp_fact = next((f for f in facts if f.fact_type == "response_time"), None)
    assert resp_fact is not None
    assert resp_fact.normalized_value["value"] == 2.0

    # Implementation (8 weeks -> 56 days)
    impl_fact = next((f for f in facts if f.fact_type == "implementation_duration"), None)
    assert impl_fact is not None
    assert impl_fact.normalized_value["normalized_days"] == 56


def test_table_pricing_fact_extraction():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="Commercial Table",
        tables_json=[
            {
                "page_number": 1,
                "rows": [
                    ["Item Description", "Quantity", "Unit Price", "Total Price"],
                    ["Core SIEM Server License", "1", "$45,000", "$45,000"],
                    ["Managed Log Ingestion Node", "4", "$12,000", "$48,000"],
                ],
                "row_count": 3,
                "col_count": 4,
            }
        ],
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    facts = FactExtractor.extract_facts_from_clauses(clauses, [page])

    table_price_facts = [f for f in facts if f.rule_id == "RULE-TABLE-PRICE-001"]
    assert len(table_price_facts) == 2
    assert table_price_facts[0].normalized_value["amount"] == 45000.0
    assert table_price_facts[0].normalized_value["item_name"] == "Core SIEM Server License"
    assert table_price_facts[1].normalized_value["amount"] == 48000.0
