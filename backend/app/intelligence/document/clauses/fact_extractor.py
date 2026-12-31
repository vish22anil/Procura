"""
Deterministic Fact Extractor.
Parses quantitative and structural procurement commitments from segmented clauses
and tabular matrices using centralized regex rules and mathematical normalization.
"""

import re
import uuid
from typing import Any, Dict, List, Optional, Tuple

from app.models.document_page import DocumentPage
from app.intelligence.document.models import BoundingBox
from app.intelligence.document.clauses.models import (
    ExtractedClauseModel,
    ExtractedFactModel,
    EvidenceReferenceModel,
)
from app.intelligence.document.clauses.patterns import (
    FACT_RULES_PRICE,
    FACT_RULES_CONTRACT_DURATION,
    FACT_RULES_SLA,
    FACT_RULES_IMPLEMENTATION,
    FACT_RULES_PAYMENT,
    FACT_RULES_WARRANTY,
    FACT_RULES_SUPPORT,
    FACT_RULES_CERTIFICATION,
    FACT_RULES_RENEWAL,
    FACT_RULES_TERMINATION,
)


class FactExtractor:
    """
    Rule-based fact extraction engine producing normalized procurement parameters.
    """

    @classmethod
    def extract_facts_from_clauses(
        cls,
        clauses: List[ExtractedClauseModel],
        document_pages: List[DocumentPage],
    ) -> List[ExtractedFactModel]:
        """
        Extract all structured facts from clauses and document tables.
        """
        all_facts: List[ExtractedFactModel] = []
        page_map: Dict[uuid.UUID, DocumentPage] = {p.id: p for p in document_pages}

        # 1. Text-based clause fact extraction
        for clause in clauses:
            page = page_map.get(clause.document_page_id)
            text_blocks = page.text_blocks_json if page else []
            clause_facts = cls._extract_from_text(clause, text_blocks)
            clause.facts.extend(clause_facts)
            all_facts.extend(clause_facts)

        # 2. Table-based fact extraction
        table_facts = cls._extract_from_tables(clauses, document_pages)
        all_facts.extend(table_facts)

        return all_facts

    @classmethod
    def _extract_from_text(
        cls,
        clause: ExtractedClauseModel,
        text_blocks: List[Dict[str, Any]],
    ) -> List[ExtractedFactModel]:
        facts: List[ExtractedFactModel] = []
        text = clause.normalized_text

        # A. Price Extraction
        for rule_id, pattern in FACT_RULES_PRICE:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                amt_str = match.group("amt").replace(",", "")
                mult = match.group("mult").lower() if match.group("mult") else None
                curr_str = match.group("curr") if match.group("curr") else None
                freq = match.group("freq").lower() if match.group("freq") else None

                try:
                    base_val = float(amt_str)
                    multiplier = 1.0
                    if mult in ("lakh", "lakhs", "lac", "lacs"):
                        multiplier = 100_000.0
                    elif mult in ("crore", "crores", "cr"):
                        multiplier = 10_000_000.0
                    elif mult in ("million", "mn", "m"):
                        multiplier = 1_000_000.0
                    elif mult in ("billion", "bn", "b"):
                        multiplier = 1_000_000_000.0
                    elif mult in ("k",):
                        multiplier = 1_000.0

                    normalized_amt = base_val * multiplier
                    currency_code = cls._normalize_currency(curr_str)
                    norm_freq = cls._normalize_frequency(freq)

                    evidence = cls._build_fact_evidence(
                        clause=clause,
                        raw_match=raw_str,
                        rule_id=rule_id,
                        text_blocks=text_blocks,
                    )

                    facts.append(
                        ExtractedFactModel(
                            id=uuid.uuid4(),
                            clause_id=clause.id,
                            proposal_id=clause.proposal_id,
                            document_page_id=clause.document_page_id,
                            fact_type="price",
                            normalized_value={
                                "amount": normalized_amt,
                                "currency": currency_code,
                                "frequency": norm_freq,
                                "raw_amount_string": amt_str,
                            },
                            raw_value=raw_str,
                            currency=currency_code,
                            confidence=0.95,
                            rule_id=rule_id,
                            evidence_reference=evidence,
                        )
                    )
                except (ValueError, TypeError):
                    continue

        # B. Contract Duration Extraction
        for rule_id, pattern in FACT_RULES_CONTRACT_DURATION:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val_str = match.group("val")
                unit_str = match.group("unit").lower()

                try:
                    num_val = int(val_str)
                    months = num_val * 12 if "year" in unit_str or "yr" in unit_str else num_val

                    evidence = cls._build_fact_evidence(
                        clause=clause,
                        raw_match=raw_str,
                        rule_id=rule_id,
                        text_blocks=text_blocks,
                    )

                    facts.append(
                        ExtractedFactModel(
                            id=uuid.uuid4(),
                            clause_id=clause.id,
                            proposal_id=clause.proposal_id,
                            document_page_id=clause.document_page_id,
                            fact_type="contract_duration",
                            normalized_value={
                                "duration_value": num_val,
                                "duration_unit": unit_str,
                                "normalized_months": months,
                            },
                            raw_value=raw_str,
                            unit="months",
                            confidence=0.95,
                            rule_id=rule_id,
                            evidence_reference=evidence,
                        )
                    )
                except (ValueError, TypeError):
                    continue

        # C. SLA Extraction
        for rule_id, pattern in FACT_RULES_SLA:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val_str = match.group("val")
                
                try:
                    if "RESP" in rule_id:
                        unit_str = match.group("unit").lower()
                        resp_val = float(val_str)
                        hours = resp_val / 60.0 if "min" in unit_str else resp_val

                        evidence = cls._build_fact_evidence(
                            clause=clause,
                            raw_match=raw_str,
                            rule_id=rule_id,
                            text_blocks=text_blocks,
                        )

                        facts.append(
                            ExtractedFactModel(
                                id=uuid.uuid4(),
                                clause_id=clause.id,
                                proposal_id=clause.proposal_id,
                                document_page_id=clause.document_page_id,
                                fact_type="response_time",
                                normalized_value={
                                    "value": resp_val,
                                    "unit": unit_str,
                                    "normalized_hours": hours,
                                },
                                raw_value=raw_str,
                                unit="hours",
                                confidence=0.95,
                                rule_id=rule_id,
                                evidence_reference=evidence,
                            )
                        )
                    else:
                        metric_str = match.group("metric").lower()
                        sla_pct = float(val_str)

                        evidence = cls._build_fact_evidence(
                            clause=clause,
                            raw_match=raw_str,
                            rule_id=rule_id,
                            text_blocks=text_blocks,
                        )

                        facts.append(
                            ExtractedFactModel(
                                id=uuid.uuid4(),
                                clause_id=clause.id,
                                proposal_id=clause.proposal_id,
                                document_page_id=clause.document_page_id,
                                fact_type="sla",
                                normalized_value={
                                    "metric": metric_str,
                                    "value": sla_pct,
                                    "unit": "%",
                                },
                                raw_value=raw_str,
                                unit="%",
                                confidence=0.95,
                                rule_id=rule_id,
                                evidence_reference=evidence,
                            )
                        )
                except (ValueError, TypeError):
                    continue

        # D. Implementation Timeline Extraction
        for rule_id, pattern in FACT_RULES_IMPLEMENTATION:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val_str = match.group("val")
                unit_str = match.group("unit").lower()

                try:
                    num_val = int(val_str)
                    days = num_val
                    if "week" in unit_str or "wk" in unit_str:
                        days = num_val * 7
                    elif "month" in unit_str or "mo" in unit_str:
                        days = num_val * 30

                    evidence = cls._build_fact_evidence(
                        clause=clause,
                        raw_match=raw_str,
                        rule_id=rule_id,
                        text_blocks=text_blocks,
                    )

                    facts.append(
                        ExtractedFactModel(
                            id=uuid.uuid4(),
                            clause_id=clause.id,
                            proposal_id=clause.proposal_id,
                            document_page_id=clause.document_page_id,
                            fact_type="implementation_duration",
                            normalized_value={
                                "duration_value": num_val,
                                "duration_unit": unit_str,
                                "normalized_days": days,
                            },
                            raw_value=raw_str,
                            unit="days",
                            confidence=0.95,
                            rule_id=rule_id,
                            evidence_reference=evidence,
                        )
                    )
                except (ValueError, TypeError):
                    continue

        # E. Payment Terms Extraction
        for rule_id, pattern in FACT_RULES_PAYMENT:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                norm_dict: Dict[str, Any] = {}

                if "001" in rule_id:
                    pct = int(match.group("pct"))
                    term = match.group("term").lower()
                    norm_dict = {"percentage": pct, "trigger": term}
                    f_type = "payment_percentage"
                elif "002" in rule_id:
                    days = match.group("net_days") or match.group("credit_days") or match.group("inv_days")
                    norm_dict = {"credit_days": int(days) if days else 30, "terms": "Net Days"}
                    f_type = "payment_term"
                else:
                    freq = match.group("freq").lower()
                    norm_dict = {"billing_frequency": freq}
                    f_type = "payment_term"

                evidence = cls._build_fact_evidence(
                    clause=clause,
                    raw_match=raw_str,
                    rule_id=rule_id,
                    text_blocks=text_blocks,
                )

                facts.append(
                    ExtractedFactModel(
                        id=uuid.uuid4(),
                        clause_id=clause.id,
                        proposal_id=clause.proposal_id,
                        document_page_id=clause.document_page_id,
                        fact_type=f_type,
                        normalized_value=norm_dict,
                        raw_value=raw_str,
                        confidence=0.95,
                        rule_id=rule_id,
                        evidence_reference=evidence,
                    )
                )

        # F. Warranty Extraction
        for rule_id, pattern in FACT_RULES_WARRANTY:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val_str = match.group("val")
                unit_str = match.group("unit").lower()

                try:
                    num_val = int(val_str)
                    months = num_val * 12 if "year" in unit_str or "yr" in unit_str else num_val

                    evidence = cls._build_fact_evidence(
                        clause=clause,
                        raw_match=raw_str,
                        rule_id=rule_id,
                        text_blocks=text_blocks,
                    )

                    facts.append(
                        ExtractedFactModel(
                            id=uuid.uuid4(),
                            clause_id=clause.id,
                            proposal_id=clause.proposal_id,
                            document_page_id=clause.document_page_id,
                            fact_type="warranty_duration",
                            normalized_value={
                                "duration_value": num_val,
                                "duration_unit": unit_str,
                                "normalized_months": months,
                            },
                            raw_value=raw_str,
                            unit="months",
                            confidence=0.95,
                            rule_id=rule_id,
                            evidence_reference=evidence,
                        )
                    )
                except (ValueError, TypeError):
                    continue

        # Quality certifications
        for rule_id, pattern in FACT_RULES_CERTIFICATION:
            for match in pattern.finditer(text):
                raw_str = match.group("name")
                facts.append(
                    ExtractedFactModel(
                        id=uuid.uuid4(),
                        clause_id=clause.id,
                        proposal_id=clause.proposal_id,
                        document_page_id=clause.document_page_id,
                        fact_type="certification",
                        normalized_value={"name": " ".join(raw_str.upper().split())},
                        raw_value=raw_str,
                        confidence=0.95,
                        rule_id=rule_id,
                        evidence_reference=cls._build_fact_evidence(
                            clause=clause, raw_match=raw_str, rule_id=rule_id, text_blocks=text_blocks
                        ),
                    )
                )

        # G. Support Hours Extraction
        for rule_id, pattern in FACT_RULES_SUPPORT:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                hours_str = match.group("hours").replace(" ", "").lower()

                evidence = cls._build_fact_evidence(
                    clause=clause,
                    raw_match=raw_str,
                    rule_id=rule_id,
                    text_blocks=text_blocks,
                )

                facts.append(
                    ExtractedFactModel(
                        id=uuid.uuid4(),
                        clause_id=clause.id,
                        proposal_id=clause.proposal_id,
                        document_page_id=clause.document_page_id,
                        fact_type="support_hours",
                        normalized_value={"coverage": hours_str},
                        raw_value=raw_str,
                        confidence=0.95,
                        rule_id=rule_id,
                        evidence_reference=evidence,
                    )
                )

        # H. Renewal Period Extraction
        for rule_id, pattern in FACT_RULES_RENEWAL:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val = match.group("val") if "val" in match.groupdict() and match.group("val") else None
                unit = match.group("unit") if "unit" in match.groupdict() and match.group("unit") else None

                evidence = cls._build_fact_evidence(
                    clause=clause,
                    raw_match=raw_str,
                    rule_id=rule_id,
                    text_blocks=text_blocks,
                )

                facts.append(
                    ExtractedFactModel(
                        id=uuid.uuid4(),
                        clause_id=clause.id,
                        proposal_id=clause.proposal_id,
                        document_page_id=clause.document_page_id,
                        fact_type="renewal_period",
                        normalized_value={
                            "auto_renew": True,
                            "renewal_duration_value": int(val) if val else 1,
                            "renewal_duration_unit": unit or "year",
                        },
                        raw_value=raw_str,
                        confidence=0.95,
                        rule_id=rule_id,
                        evidence_reference=evidence,
                    )
                )

        # I. Termination Notice Extraction
        for rule_id, pattern in FACT_RULES_TERMINATION:
            for match in pattern.finditer(text):
                raw_str = match.group(0).strip()
                val_str = match.group("val")
                unit_str = match.group("unit").lower()

                try:
                    num_val = int(val_str)
                    days = num_val * 30 if "month" in unit_str else num_val

                    evidence = cls._build_fact_evidence(
                        clause=clause,
                        raw_match=raw_str,
                        rule_id=rule_id,
                        text_blocks=text_blocks,
                    )

                    facts.append(
                        ExtractedFactModel(
                            id=uuid.uuid4(),
                            clause_id=clause.id,
                            proposal_id=clause.proposal_id,
                            document_page_id=clause.document_page_id,
                            fact_type="termination_notice",
                            normalized_value={
                                "notice_value": num_val,
                                "notice_unit": unit_str,
                                "normalized_days": days,
                            },
                            raw_value=raw_str,
                            unit="days",
                            confidence=0.95,
                            rule_id=rule_id,
                            evidence_reference=evidence,
                        )
                    )
                except (ValueError, TypeError):
                    continue

        return facts

    @classmethod
    def _extract_from_tables(
        cls,
        clauses: List[ExtractedClauseModel],
        document_pages: List[DocumentPage],
    ) -> List[ExtractedFactModel]:
        """
        Parses commercial line item facts from structured tables.
        """
        table_facts: List[ExtractedFactModel] = []
        clause_map = {c.document_page_id: c for c in clauses if c.category == "pricing"}

        for page in document_pages:
            tables_data = page.tables_json or []
            parent_clause = clause_map.get(page.id) or (clauses[0] if clauses else None)
            if not parent_clause:
                continue

            for t_idx, table_dict in enumerate(tables_data, start=1):
                rows = table_dict.get("rows", [])
                if len(rows) < 2:
                    continue

                # Inspect header row
                header_row = [str(c).lower().strip() if c else "" for c in rows[0]]
                price_col_idx = -1
                item_col_idx = -1

                for idx, col_name in enumerate(header_row):
                    if any(k in col_name for k in ("price", "amount", "total", "cost", "fee")):
                        price_col_idx = idx
                    if any(k in col_name for k in ("item", "description", "module", "service", "deliverable")):
                        item_col_idx = idx

                if price_col_idx != -1:
                    for row_idx, row in enumerate(rows[1:], start=2):
                        if len(row) > price_col_idx and row[price_col_idx]:
                            cell_val = str(row[price_col_idx]).strip()
                            item_name = str(row[item_col_idx]).strip() if item_col_idx != -1 and len(row) > item_col_idx and row[item_col_idx] else f"Table Row {row_idx}"

                            # Parse numeric value from price cell
                            num_match = re.search(r"[\d,]+(?:\.\d{1,2})?", cell_val)
                            if num_match:
                                try:
                                    amt = float(num_match.group(0).replace(",", ""))
                                    curr = "USD"
                                    if "₹" in cell_val or "inr" in cell_val.lower():
                                        curr = "INR"
                                    elif "€" in cell_val or "eur" in cell_val.lower():
                                        curr = "EUR"

                                    evidence = EvidenceReferenceModel(
                                        document_id=parent_clause.proposal_id,
                                        document_page_id=page.id,
                                        page_number=page.page_number,
                                        quoted_text=f"Table {t_idx}, Row {row_idx}: {item_name} -> {cell_val}",
                                        bounding_box=None,
                                        extraction_method="deterministic_table_parser",
                                        rule_id="RULE-TABLE-PRICE-001",
                                        coordinate_status="Evidence coordinates unavailable",
                                    )

                                    table_facts.append(
                                        ExtractedFactModel(
                                            id=uuid.uuid4(),
                                            clause_id=parent_clause.id,
                                            proposal_id=parent_clause.proposal_id,
                                            document_page_id=page.id,
                                            fact_type="price",
                                            normalized_value={
                                                "item_name": item_name,
                                                "amount": amt,
                                                "currency": curr,
                                                "table_index": t_idx,
                                                "row_index": row_idx,
                                            },
                                            raw_value=f"{item_name}: {cell_val}",
                                            currency=curr,
                                            confidence=0.90,
                                            rule_id="RULE-TABLE-PRICE-001",
                                            evidence_reference=evidence,
                                        )
                                    )
                                except ValueError:
                                    continue

        return table_facts

    @classmethod
    def _build_fact_evidence(
        cls,
        clause: ExtractedClauseModel,
        raw_match: str,
        rule_id: str,
        text_blocks: List[Dict[str, Any]],
    ) -> EvidenceReferenceModel:
        """
        Builds precise evidence reference grounding fact match to typography blocks.
        """
        bbox = None
        coord_status = "Evidence coordinates unavailable"

        if text_blocks:
            match_words = set(re.findall(r"\w+", raw_match.lower()))
            matched_boxes: List[BoundingBox] = []

            for block in text_blocks:
                word = str(block.get("text", "")).lower()
                b_dict = block.get("bounding_box")
                if word in match_words and b_dict:
                    try:
                        matched_boxes.append(
                            BoundingBox(
                                x1=float(b_dict["x1"]),
                                y1=float(b_dict["y1"]),
                                x2=float(b_dict["x2"]),
                                y2=float(b_dict["y2"]),
                            )
                        )
                    except (KeyError, ValueError, TypeError):
                        continue

            if matched_boxes:
                bbox = BoundingBox(
                    x1=min(b.x1 for b in matched_boxes),
                    y1=min(b.y1 for b in matched_boxes),
                    x2=max(b.x2 for b in matched_boxes),
                    y2=max(b.y2 for b in matched_boxes),
                )
                coord_status = "available"

        # If specific word coordinates are unavailable, fallback to clause bounding box
        if not bbox and clause.evidence_reference.bounding_box:
            bbox = clause.evidence_reference.bounding_box
            coord_status = "available"

        return EvidenceReferenceModel(
            document_id=clause.proposal_id,
            document_page_id=clause.document_page_id,
            page_number=clause.evidence_reference.page_number,
            quoted_text=raw_match,
            bounding_box=bbox,
            extraction_method="deterministic_regex",
            rule_id=rule_id,
            coordinate_status=coord_status,
        )

    @staticmethod
    def _normalize_currency(curr_str: Optional[str]) -> str:
        if not curr_str:
            return "USD"
        c = curr_str.upper().strip().replace(".", "")
        if c in ("₹", "INR", "RS", "RUPEES"):
            return "INR"
        if c in ("$", "USD", "DOLLARS"):
            return "USD"
        if c in ("€", "EUR", "EUROS"):
            return "EUR"
        if c in ("£", "GBP", "POUNDS"):
            return "GBP"
        return "USD"

    @staticmethod
    def _normalize_frequency(freq_str: Optional[str]) -> str:
        if not freq_str:
            return "total"
        f = freq_str.lower().strip()
        if "annu" in f or "year" in f:
            return "annual"
        if "month" in f:
            return "monthly"
        if "quarter" in f:
            return "quarterly"
        if "one-time" in f or "lump" in f:
            return "one_time"
        return "total"
