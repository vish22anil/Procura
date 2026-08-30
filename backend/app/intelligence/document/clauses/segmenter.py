"""
Deterministic Clause Segmenter.
Segments raw document pages into procurement-relevant clause blocks and classifies
them into standard categories using rule-based heading and keyword matchers.
"""

import re
import uuid
from typing import Any, Dict, List, Optional, Tuple

from app.models.document_page import DocumentPage
from app.intelligence.document.models import BoundingBox
from app.intelligence.document.clauses.models import (
    ExtractedClauseModel,
    EvidenceReferenceModel,
)
from app.intelligence.document.clauses.patterns import CLAUSE_CATEGORY_RULES


class ClauseSegmenter:
    """
    Deterministic segmentation engine breaking page text into structured clause units.
    """

    @classmethod
    def segment_pages(
        cls,
        document_pages: List[DocumentPage],
        proposal_id: uuid.UUID,
    ) -> List[ExtractedClauseModel]:
        """
        Segment and classify clauses across all pages of a proposal.
        """
        extracted_clauses: List[ExtractedClauseModel] = []

        for page in document_pages:
            page_text = (page.extracted_text or "").strip()
            if not page_text:
                continue

            # Split into paragraph / section candidates
            raw_sections = cls._split_into_sections(page_text)
            text_blocks_data = page.text_blocks_json or []

            for sec_text in raw_sections:
                clean_sec = " ".join(sec_text.split())
                if len(clean_sec) < 15:
                    continue

                category, rule_id, confidence, title = cls._classify_clause(sec_text)

                # Resolve bounding box coordinates from page text blocks
                bbox, coord_status = cls._resolve_bounding_box(clean_sec, text_blocks_data)

                evidence = EvidenceReferenceModel(
                    document_id=proposal_id,
                    document_page_id=page.id,
                    page_number=page.page_number,
                    quoted_text=clean_sec[:300],  # Verbatim citation snippet
                    bounding_box=bbox,
                    extraction_method="deterministic_rule_segmenter",
                    rule_id=rule_id,
                    coordinate_status=coord_status,
                )

                clause = ExtractedClauseModel(
                    id=uuid.uuid4(),
                    proposal_id=proposal_id,
                    document_page_id=page.id,
                    category=category,
                    title=title,
                    raw_text=sec_text.strip(),
                    normalized_text=clean_sec,
                    confidence=confidence,
                    extraction_method="rule_segmenter",
                    evidence_reference=evidence,
                    facts=[],
                )
                extracted_clauses.append(clause)

        return extracted_clauses

    @classmethod
    def _split_into_sections(cls, text: str) -> List[str]:
        """
        Splits page text by double newlines or numbered section prefixes (e.g. '1. ', 'Section 2:').
        """
        # First split by double newlines
        paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]

        sections: List[str] = []
        section_prefix_pattern = re.compile(
            r"^(?:\d+[\.\)]|\bsection\s+\d+[\.\:]|\barticle\s+\d+[\.\:])\s+",
            re.IGNORECASE,
        )

        for p in paragraphs:
            # If paragraph contains multiple numbered sections on separate lines, split them
            lines = [l.strip() for l in p.split("\n") if l.strip()]
            current_chunk: List[str] = []

            for line in lines:
                if section_prefix_pattern.match(line) and current_chunk:
                    sections.append("\n".join(current_chunk))
                    current_chunk = [line]
                else:
                    current_chunk.append(line)

            if current_chunk:
                sections.append("\n".join(current_chunk))

        return sections

    @classmethod
    def _classify_clause(cls, section_text: str) -> Tuple[str, str, float, str]:
        """
        Classifies a section against category heading and keyword rules.
        Returns: (category, rule_id, confidence, title)
        """
        first_line = section_text.split("\n")[0].strip()

        # 1. Test Category Heading Rules (Confidence: 0.95)
        for category, rules in CLAUSE_CATEGORY_RULES.items():
            for rule_id, pattern in rules:
                if "HEAD" in rule_id and pattern.search(first_line):
                    title = first_line[:120].strip()
                    return category, rule_id, 0.95, title

        # 2. Test Category Keyword Rules (Confidence: 0.80)
        for category, rules in CLAUSE_CATEGORY_RULES.items():
            for rule_id, pattern in rules:
                if "KW" in rule_id and pattern.search(section_text):
                    title = first_line[:120].strip() if len(first_line) < 120 else f"{category.replace('_', ' ').title()} Clause"
                    return category, rule_id, 0.80, title

        # 3. Default fallback
        fallback_title = first_line[:80].strip() if len(first_line) < 80 else "General Provision"
        return "other", "CLAUSE-FALLBACK-001", 0.50, fallback_title

    @classmethod
    def _resolve_bounding_box(
        cls,
        clause_text: str,
        text_blocks: List[Dict[str, Any]],
    ) -> Tuple[Optional[BoundingBox], str]:
        """
        Resolves bounding box geometry by matching words in clause with extracted text block coordinates.
        Never fabricates coordinates; returns (None, 'Evidence coordinates unavailable') if unresolved.
        """
        if not text_blocks:
            return None, "Evidence coordinates unavailable"

        clause_words = set(re.findall(r"\w+", clause_text.lower()))
        matched_boxes: List[BoundingBox] = []

        for block in text_blocks:
            word = str(block.get("text", "")).lower()
            bbox_dict = block.get("bounding_box")
            if word in clause_words and bbox_dict:
                try:
                    matched_boxes.append(
                        BoundingBox(
                            x1=float(bbox_dict["x1"]),
                            y1=float(bbox_dict["y1"]),
                            x2=float(bbox_dict["x2"]),
                            y2=float(bbox_dict["y2"]),
                        )
                    )
                except (KeyError, ValueError, TypeError):
                    continue

        if not matched_boxes:
            return None, "Evidence coordinates unavailable"

        # Calculate bounding envelope across matched word blocks
        min_x = min(b.x1 for b in matched_boxes)
        min_y = min(b.y1 for b in matched_boxes)
        max_x = max(b.x2 for b in matched_boxes)
        max_y = max(b.y2 for b in matched_boxes)

        return BoundingBox(x1=min_x, y1=min_y, x2=max_x, y2=max_y), "available"
