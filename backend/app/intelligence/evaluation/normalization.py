"""
Normalization utilities for durations, currencies, percentages, and requirement criteria.
"""

import re
from typing import Any, Dict, Optional, Tuple
from app.intelligence.evaluation.models import EvaluationOperator


class Normalizer:
    """
    Normalizes criteria, units, and values for deterministic evaluation.
    """

    @staticmethod
    def normalize_duration_to_days(value: float, unit: str) -> float:
        """
        Normalizes any duration unit (days, weeks, months, years) to days.
        """
        clean_unit = (unit or "days").lower().strip()
        if "year" in clean_unit or clean_unit == "yr" or clean_unit == "yrs":
            return value * 365.0
        elif "month" in clean_unit or clean_unit == "mo" or clean_unit == "mos":
            return value * 30.0
        elif "week" in clean_unit or clean_unit == "wk" or clean_unit == "wks":
            return value * 7.0
        elif "day" in clean_unit or clean_unit == "d":
            return float(value)
        elif "hour" in clean_unit or clean_unit == "hr" or clean_unit == "hrs":
            return value / 24.0
        return float(value)

    @staticmethod
    def normalize_duration_to_months(value: float, unit: str) -> float:
        """
        Normalizes durations to months.
        """
        clean_unit = (unit or "months").lower().strip()
        if "year" in clean_unit or clean_unit == "yr" or clean_unit == "yrs":
            return value * 12.0
        elif "month" in clean_unit:
            return float(value)
        elif "week" in clean_unit:
            return (value * 7.0) / 30.0
        elif "day" in clean_unit:
            return value / 30.0
        return float(value)

    @staticmethod
    def parse_criteria_from_text(
        name: str,
        description: Optional[str] = None,
        acceptance_criteria: Optional[str] = None,
        category: Optional[str] = None,
    ) -> Tuple[str, EvaluationOperator, Any, Optional[str], Optional[str]]:
        """
        Extracts deterministic evaluation field, operator, target value, unit, and currency
        from requirement text when explicit structured fields are not present.

        Returns: (evaluation_field, operator, target_value, unit, currency)
        """
        full_text = f"{name} {description or ''} {acceptance_criteria or ''} {category or ''}".lower()

        # 1. SLA / Availability %
        sla_match = re.search(r'(?:sla|uptime|availability)[^0-9%]*?([0-9]{2}(?:\.[0-9]+)?)\s*%', full_text)
        if not sla_match:
            sla_match = re.search(r'([0-9]{2}(?:\.[0-9]+)?)\s*%\s*(?:sla|uptime|availability|monthly|annual)', full_text)
        if not sla_match and (category or "").lower() in ("sla", "uptime"):
            sla_match = re.search(r'([0-9]{2}(?:\.[0-9]+)?)\s*%', full_text)
        if sla_match:
            val = float(sla_match.group(1))
            return "sla", EvaluationOperator.GTE, val, "%", None

        # 2. Response Time (Hours)
        resp_match = re.search(r'(?:response time|incident response)\s*(?:<=|within|less than|<)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:hours?|hrs?)', full_text)
        if resp_match:
            val = float(resp_match.group(1))
            return "response_time", EvaluationOperator.LTE, val, "hours", None

        # 3. Implementation Duration (Days / Weeks / Months)
        impl_match = re.search(r'(?:implementation|deploy(?:ment)?|timeline|go-live)\s*(?:<=|within|under|less than|<)?\s*([0-9]+)\s*(days?|weeks?|months?|wks?|mo|yrs?|years?)', full_text)
        if not impl_match:
            impl_match = re.search(r'(?:within|under|less than|<=)\s*([0-9]+)\s*(days?|weeks?|months?|wks?|mo)\s*(?:implementation|deployment|timeline)?', full_text)
        if impl_match:
            val = float(impl_match.group(1))
            unit = impl_match.group(2)
            norm_days = Normalizer.normalize_duration_to_days(val, unit)
            return "implementation_duration", EvaluationOperator.LTE, norm_days, "days", None

        # 4. Pricing / Budget
        # INR Lakhs / Crores
        inr_lakh_match = re.search(r'(?:budget|cost|price|fee)\s*(?:<=|below|under|within|maximum|<)?\s*(?:inr|rs\.?|₹)?\s*([0-9]+(?:\.[0-9]+)?)\s*(lakh|lakhs|lac|crore|crores|cr)', full_text)
        if inr_lakh_match:
            num = float(inr_lakh_match.group(1))
            mult_str = inr_lakh_match.group(2)
            mult = 10000000.0 if "crore" in mult_str or mult_str == "cr" else 100000.0
            return "price", EvaluationOperator.LTE, num * mult, None, "INR"

        # Standard Currency ($ / INR / EUR / GBP)
        curr_price_match = re.search(r'(?:budget|cost|price|fee)\s*(?:<=|below|under|within|maximum|<)?\s*(\$|inr|usd|eur|gbp|₹|€|£)\s*([0-9,]+(?:\.[0-9]+)?)', full_text)
        if curr_price_match:
            symbol = curr_price_match.group(1).upper()
            curr = "USD" if symbol == "$" else ("INR" if symbol in ("INR", "₹") else ("EUR" if symbol in ("EUR", "€") else ("GBP" if symbol in ("GBP", "£") else symbol)))
            amount = float(curr_price_match.group(2).replace(",", ""))
            return "price", EvaluationOperator.LTE, amount, None, curr

        # 5. Contract Duration
        term_match = re.search(r'(?:contract|agreement|term|duration)\s*(?:period|duration)?\s*(?:>=|at least|minimum|>)?\s*([0-9]+)\s*(months?|years?|yrs?|mo)', full_text)
        if term_match:
            num = float(term_match.group(1))
            unit = term_match.group(2)
            norm_months = Normalizer.normalize_duration_to_months(num, unit)
            return "contract_duration", EvaluationOperator.GTE, norm_months, "months", None

        # 6. Warranty Duration
        warr_match = re.search(r'(?:warranty|guarantee)\s*(?:period)?\s*(?:>=|at least|minimum|>)?\s*([0-9]+)\s*(months?|years?|yrs?|mo)', full_text)
        if warr_match:
            num = float(warr_match.group(1))
            unit = warr_match.group(2)
            norm_months = Normalizer.normalize_duration_to_months(num, unit)
            return "warranty_duration", EvaluationOperator.GTE, norm_months, "months", None

        # 7. Support Hours (24x7, 8x5)
        if "24x7" in full_text or "24/7" in full_text or "round the clock" in full_text:
            return "support_hours", EvaluationOperator.CONTAINS, "24x7", None, None
        elif "8x5" in full_text or "business hours" in full_text:
            return "support_hours", EvaluationOperator.CONTAINS, "8x5", None, None

        # 8. Security & Certifications (ISO 27001, SOC 2, HIPAA, GDPR, PCI-DSS)
        for cert in ["iso 27001", "iso27001", "soc 2", "soc2", "hipaa", "gdpr", "pci-dss", "pci dss"]:
            if cert in full_text:
                return "compliance", EvaluationOperator.CONTAINS, cert.upper(), None, None

        # 9. Payment Terms / Credit Days
        net_match = re.search(r'net\s*([0-9]+)', full_text)
        if net_match:
            credit_days = float(net_match.group(1))
            return "payment_term", EvaluationOperator.GTE, credit_days, "days", None

        # 10. Fallback: Generic text containment on requirement name
        return "general", EvaluationOperator.CONTAINS, name.lower().strip(), None, None
