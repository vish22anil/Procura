"""
Centralized Rule and Pattern Registry for Deterministic Clause Segmentation and Fact Extraction.
All regex patterns, heading keywords, and normalization lookup tables are defined here.
"""

import re
from typing import Dict, List, Pattern, Tuple


# ==============================================================================
# 1. CLAUSE CATEGORY HEADINGS & KEYWORD MATCHERS
# ==============================================================================

CLAUSE_CATEGORY_RULES: Dict[str, List[Tuple[str, Pattern]]] = {
    "pricing": [
        ("CLAUSE-HEAD-PRICE-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:commercial\s+proposal|commercials|pricing(?:\s+schedule|\s+summary)?|fee\s+schedule|cost\s+breakdown|costing|financial\s+bid|total\s+cost\s+of\s+ownership|pricing\s+and\s+commercials)\b", re.IGNORECASE)),
        ("CLAUSE-KW-PRICE-002", re.compile(r"\b(?:total\s+contract\s+price|license\s+fee|unit\s+price|grand\s+total|pricing\s+table|annual\s+subscription\s+fee)\b", re.IGNORECASE)),
    ],
    "payment_terms": [
        ("CLAUSE-HEAD-PAY-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:payment\s+terms|billing\s+schedule|invoicing\s+and\s+payment|milestone\s+payments|commercial\s+terms)\b", re.IGNORECASE)),
        ("CLAUSE-KW-PAY-002", re.compile(r"\b(?:net\s+\d+\s+days|upfront\s+payment|payment\s+milestones|invoiced\s+quarterly|advance\s+payment)\b", re.IGNORECASE)),
    ],
    "sla": [
        ("CLAUSE-HEAD-SLA-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:service\s+level\s+agreement|sla|availability\s+guarantee|uptime\s+commitment|service\s+levels)\b", re.IGNORECASE)),
        ("CLAUSE-KW-SLA-002", re.compile(r"\b(?:monthly\s+uptime|system\s+availability|service\s+credits|unexcused\s+downtime|sla\s+threshold)\b", re.IGNORECASE)),
    ],
    "support": [
        ("CLAUSE-HEAD-SUPP-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:support\s+and\s+maintenance|support\s+services|customer\s+support|helpdesk|incident\s+management)\b", re.IGNORECASE)),
        ("CLAUSE-KW-SUPP-002", re.compile(r"\b(?:24x7\s+support|business\s+hours\s+support|priority\s+1\s+response|helpdesk\s+ticketing)\b", re.IGNORECASE)),
    ],
    "warranty": [
        ("CLAUSE-HEAD-WARR-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:warranty|guarantee|defect\s+liability\s+period|product\s+warranty)\b", re.IGNORECASE)),
        ("CLAUSE-KW-WARR-002", re.compile(r"\b(?:warranty\s+period|defect\s+rectification|comprehensive\s+warranty|standard\s+warranty)\b", re.IGNORECASE)),
    ],
    "implementation": [
        ("CLAUSE-HEAD-IMPL-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:implementation\s+timeline|delivery\s+schedule|project\s+milestones|deployment\s+plan|rollout\s+schedule)\b", re.IGNORECASE)),
        ("CLAUSE-KW-IMPL-002", re.compile(r"\b(?:go-live|implementation\s+period|delivery\s+timeline|milestone\s+completion)\b", re.IGNORECASE)),
    ],
    "security": [
        ("CLAUSE-HEAD-SEC-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:security\s+and\s+data\s+protection|information\s+security|cybersecurity|data\s+privacy|confidentiality)\b", re.IGNORECASE)),
        ("CLAUSE-KW-SEC-002", re.compile(r"\b(?:soc\s*2|iso\s*27001|aes-256|data\s+encryption|vulnerability\s+assessment)\b", re.IGNORECASE)),
    ],
    "compliance": [
        ("CLAUSE-HEAD-COMP-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:compliance|regulatory\s+compliance|statutory\s+requirements|standards\s+and\s+governance)\b", re.IGNORECASE)),
        ("CLAUSE-KW-COMP-002", re.compile(r"\b(?:gdpr|hipaa|audit\s+rights|regulatory\s+audit|compliance\s+certificate)\b", re.IGNORECASE)),
    ],
    "liability": [
        ("CLAUSE-HEAD-LIAB-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:limitation\s+of\s+liability|indemnity|indemnification|damages\s+and\s+liability)\b", re.IGNORECASE)),
        ("CLAUSE-KW-LIAB-002", re.compile(r"\b(?:aggregate\s+liability|consequential\s+damages|indemnify\s+and\s+hold\s+harmless)\b", re.IGNORECASE)),
    ],
    "termination": [
        ("CLAUSE-HEAD-TERM-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:termination|cancellation|termination\s+for\s+cause|termination\s+for\s+convenience|exit\s+management)\b", re.IGNORECASE)),
        ("CLAUSE-KW-TERM-002", re.compile(r"\b(?:notice\s+of\s+termination|right\s+to\s+terminate|30\s+days\s+written\s+notice)\b", re.IGNORECASE)),
    ],
    "renewal": [
        ("CLAUSE-HEAD-RENW-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:renewal|contract\s+extension|term\s+and\s+renewal|auto-renewal)\b", re.IGNORECASE)),
        ("CLAUSE-KW-RENW-002", re.compile(r"\b(?:automatic\s+renewal|renewed\s+for\s+additional|extension\s+of\s+term)\b", re.IGNORECASE)),
    ],
    "contract_terms": [
        ("CLAUSE-HEAD-CONT-001", re.compile(r"^(?:section\s+\d+[\.\:]\s*)?(?:contract\s+period|term\s+of\s+agreement|scope\s+of\s+work|general\s+terms\s+and\s+conditions)\b", re.IGNORECASE)),
        ("CLAUSE-KW-CONT-002", re.compile(r"\b(?:effective\s+date|master\s+services\s+agreement|period\s+of\s+performance)\b", re.IGNORECASE)),
    ],
}


# ==============================================================================
# 2. DETERMINISTIC FACT EXTRACTION PATTERNS
# ==============================================================================

# A. Price & Currency Patterns
FACT_RULES_PRICE = [
    (
        "RULE-PRICE-001",
        re.compile(
            r"(?P<curr>₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP)\s*(?P<amt>[\d,]+(?:\.\d{1,2})?)\s*(?P<mult>lakh|lakhs|lac|lacs|crore|crores|cr|million|mn|m|billion|bn|b|k)?(?:\s*(?P<freq>per\s+annum|per\s+year|annually|annual|per\s+month|monthly|per\s+quarter|quarterly|one-time|lump\s*sum|total))?",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-PRICE-002",
        re.compile(
            r"\b(?P<amt>[\d,]+(?:\.\d{1,2})?)\s*(?P<mult>lakh|lakhs|lac|lacs|crore|crores|cr|million|mn|billion|bn)\s*(?P<curr>INR|USD|EUR|GBP|rupees|dollars)?(?:\s*(?P<freq>per\s+annum|annually|annual|per\s+month|monthly|quarterly|one-time|total))?",
            re.IGNORECASE,
        ),
    ),
]

# B. Contract Duration Patterns
FACT_RULES_CONTRACT_DURATION = [
    (
        "RULE-CONTRACT-001",
        re.compile(
            r"\b(?:contract\s+(?:term|period|duration)|term\s+of\s+(?:the\s+)?agreement|period\s+of\s+performance)\s*(?:is|of|for|shall\s+be)?\s*(?P<val>\d+)\s*(?P<unit>year|years|yr|yrs|month|months|mo|mos)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-CONTRACT-002",
        re.compile(
            r"\b(?P<val>\d+)\s*(?P<unit>year|years|yr|yrs|month|months|mo|mos)\s*(?:contract|agreement|term|period)\b",
            re.IGNORECASE,
        ),
    ),
]

# C. Service Level Agreement (SLA) & Response Time Patterns
FACT_RULES_SLA = [
    (
        "RULE-SLA-001",
        re.compile(
            r"\b(?P<val>\d{2}(?:\.\d{1,4})?)\s*%\s*(?P<period>monthly|annual|quarterly)?\s*(?:service\s+)?(?P<metric>uptime|availability|service\s+level)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-SLA-002",
        re.compile(
            r"\b(?P<metric>uptime|availability)\s*(?:of|target|commitment|guarantee)?\s*(?:is|of|not\s+less\s+than)?\s*(?P<val>\d{2}(?:\.\d{1,4})?)\s*%\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-SLA-RESP-001",
        re.compile(
            r"\b(?:incident\s+|support\s+|p1\s+)?response\s+time\s*(?:of|within|is|<=)?\s*(?P<val>\d+(?:\.\d+)?)\s*(?P<unit>minute|minutes|min|mins|hour|hours|hr|hrs|day|days)\b",
            re.IGNORECASE,
        ),
    ),
]

# D. Implementation Timeline Patterns
FACT_RULES_IMPLEMENTATION = [
    (
        "RULE-IMPL-001",
        re.compile(
            r"\b(?:implementation|deployment|rollout|delivery)\s*(?:completed\s+)?(?:timeline|schedule|period|duration|within)?\s*(?:of|is|within)?\s*(?P<val>\d+)\s*(?P<unit>week|weeks|wk|wks|day|days|month|months|mo|mos)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-IMPL-002",
        re.compile(
            r"\b(?P<val>\d+)\s*(?P<unit>week|weeks|wk|wks|day|days|month|months)\s*(?:implementation|deployment|delivery\s+timeline)\b",
            re.IGNORECASE,
        ),
    ),
]

# E. Payment Terms Patterns
FACT_RULES_PAYMENT = [
    (
        "RULE-PAYMENT-001",
        re.compile(
            r"\b(?P<pct>\d{1,3})\s*%\s*(?:as\s+|payable\s+as\s+)?(?P<term>upfront|advance|on\s+signing|on\s+delivery|on\s+acceptance|on\s+completion|on\s+go-live)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-PAYMENT-002",
        re.compile(
            r"\b(?:net\s*(?P<net_days>\d{1,3})|(?P<credit_days>\d{1,3})\s*days\s*credit|within\s*(?P<inv_days>\d{1,3})\s*days\s*(?:of|from)\s*invoice)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-PAYMENT-003",
        re.compile(
            r"\b(?P<freq>monthly|quarterly|annual|annually|milestone-based)\s*(?:invoicing|billing|payments?)\b",
            re.IGNORECASE,
        ),
    ),
]

# F. Warranty Patterns
FACT_RULES_WARRANTY = [
    (
        "RULE-WARRANTY-001",
        re.compile(
            r"\b(?P<val>\d+)\s*(?P<unit>year|years|yr|yrs|month|months|mo|mos)\s*(?:comprehensive\s+|standard\s+|product\s+)?warranty\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-WARRANTY-002",
        re.compile(
            r"\bwarranty\s*(?:period|duration)?\s*(?:of|is|for)?\s*(?P<val>\d+)\s*(?P<unit>year|years|yr|yrs|month|months|mo|mos)\b",
            re.IGNORECASE,
        ),
    ),
]

# G. Support Patterns
FACT_RULES_SUPPORT = [
    (
        "RULE-SUPPORT-001",
        re.compile(
            r"\b(?P<hours>24\s*x\s*7|24\/7|8\s*x\s*5|9\s*x\s*5|business[- ]hours?)\s*(?:support|helpdesk|coverage|technical\s+assistance)\b",
            re.IGNORECASE,
        ),
    ),
]

# Quality certifications common in manufacturing and automotive supply
FACT_RULES_CERTIFICATION = [
    (
        "RULE-CERT-001",
        re.compile(r"\b(?P<name>IATF\s*16949|ISO\s*9001|ISO\s*14001|ISO\s*45001)\b", re.IGNORECASE),
    ),
]

# H. Renewal Patterns
FACT_RULES_RENEWAL = [
    (
        "RULE-RENEWAL-001",
        re.compile(
            r"\b(?P<type>automatic|auto(?:matic)?[- ]renew(?:al)?)\s*(?:for\s+(?:an\s+additional\s+)?(?P<val>\d+)\s*(?P<unit>year|years|month|months))?\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-RENEWAL-002",
        re.compile(
            r"\brenew(?:al)?\s*(?:for\s+(?:an\s+additional|another)\s+)?(?P<val>\d+)\s*(?P<unit>year|years|month|months)\b",
            re.IGNORECASE,
        ),
    ),
]

# I. Termination Notice Patterns
FACT_RULES_TERMINATION = [
    (
        "RULE-TERMINATION-001",
        re.compile(
            r"\b(?:termination|terminate|cancellation)\s*(?:with|upon|subject\s+to)?\s*(?P<val>\d+)\s*(?P<unit>day|days|month|months)\s*(?:prior\s+)?(?:written\s+)?notice\b",
            re.IGNORECASE,
        ),
    ),
    (
        "RULE-TERMINATION-002",
        re.compile(
            r"\b(?P<val>\d+)\s*(?P<unit>day|days|month|months)\s*(?:prior\s+)?(?:written\s+)?notice\s*(?:for|of)?\s*termination\b",
            re.IGNORECASE,
        ),
    ),
]
