# Requirement Matching & Multi-Vendor Evaluation Engine

## 1. Architectural Principles
The Procura Evaluation Engine provides a deterministic, multi-criteria procurement scoring and risk analysis system. It matches formal procurement criteria against extracted proposal facts and contract clauses, computing explainable dimensional scores (Commercial, Technical, Risk) and maintaining physical vector citations `[x1, y1, x2, y2]` without using generative LLMs.

---

## 2. Evaluation Flow

```text
Procurement Requirement (SLA >= 99.9%, Budget <= INR 50L, Implementation <= 60d)
       │
       ▼
Normalized Criteria Parser (Units: days, months, %; Operators: gte, lte, eq, contains)
       │
       ▼
Extracted Procurement Facts (ProcurementFact: amount, currency, uptime %, duration)
       │
       ▼
Deterministic Requirement Matcher (Status: meets [1.0], partially_meets [0.5], does_not_meet [0.0], unknown)
       │
       ▼
Deterministic Risk Engine (Rules: RISK-MANDATORY-001, RISK-PAYMENT-001, RISK-RENEWAL-001)
       │
       ▼
Weighted Scoring & Ranking Engine (Importance: Mandatory=4, High=3, Medium=2, Low=1)
       │
       ▼
Grounded Findings & Evidence Generation (ProposalFinding + EvidenceReference)
       │
       ▼
Interactive Human Review Workspace (Accept / Reject / Request Clarification)
       │
       ▼
Future AI Reasoning Layer (Semantic Synthesis & Decision Drafting)
```

---

## 3. Match Operators & Status Taxonomy

### Operators
- `gte` (`>=`): Value must be greater than or equal to target (e.g. SLA availability, contract duration, warranty).
- `lte` (`<=`): Value must be less than or equal to target (e.g. Price, response time hours, implementation days).
- `gt` (`>`), `lt` (`<`), `eq` (`==`): Exact numeric or string matches.
- `contains`: Verifies keyword or certification presence (e.g. `ISO 27001`, `SOC 2`).
- `boolean_required`: Flag indicating mandatory feature presence.

### Match Statuses
| Status | Score Weight | Definition |
| :--- | :--- | :--- |
| `meets` | `1.0` | Extracted fact completely satisfies or exceeds requirement threshold. |
| `partially_meets` | `0.5` | Extracted fact partially satisfies requirement (e.g. 8x5 support when 24x7 requested). |
| `does_not_meet` | `0.0` | Extracted fact fails requirement threshold. |
| `unknown` | Excluded | No verifiable evidence was extracted from the proposal; tracked as a coverage gap. |
| `not_evaluated` | Excluded | Requirement was not configured or omitted from active evaluation. |

---

## 4. Scoring Methodology & Formulas

### A. Importance Weightings
- **Mandatory / Critical**: Weight = `4.0`
- **High / Important**: Weight = `3.0`
- **Medium**: Weight = `2.0`
- **Low / Optional**: Weight = `1.0`

### B. Coverage Percentage Formula
$$\text{Coverage \%} = \frac{\sum_{m \in \text{Evaluated}} \text{Weight}(m)}{\sum_{m \in \text{All}} \text{Weight}(m)} \times 100$$

Criteria with `status == unknown` are explicitly excluded from score numerators and denominators to prevent false precision.

### C. Dimension Score Formula
$$\text{Score}_{\text{Dimension}} = \frac{\sum_{m \in \text{Evaluated}} \text{Score}(m) \times \text{Weight}(m)}{\sum_{m \in \text{Evaluated}} \text{Weight}(m)} \times 100$$

### D. Composite Vendor Score
$$\text{Overall Score} = (0.45 \times \text{Technical}) + (0.40 \times \text{Commercial}) + (0.15 \times \text{Risk})$$

### E. Ranking Eligibility Rules
- **Mandatory Failure Penalty**: Any vendor failing a `Mandatory` requirement (`mandatory_failures > 0`) is marked `ranking_eligible = false` and `decision_recommendation = "disqualified"`.
- **Low Coverage Guard**: If $\text{Coverage \%} < 50.0\%$, the vendor is marked `ranking_eligible = false` and `decision_recommendation = "requires_human_review"`.
- **Tie Handling**: Ties in overall score and risk count share the same ordinal rank.

---

## 5. Risk Rule Registry

| Rule ID | Severity | Trigger Description |
| :--- | :--- | :--- |
| `RISK-MANDATORY-001` | `critical` | Vendor proposal fails a mandatory requirement (`does_not_meet`). |
| `RISK-MANDATORY-002` | `high` | No evidence found for a mandatory requirement (`unknown`). |
| `RISK-REQ-FAIL-001` | `high` | Vendor proposal fails a non-mandatory requirement. |
| `RISK-PAYMENT-001` | `medium` | Upfront advance payment requested exceeds `50%`. |
| `RISK-TERMINATION-001` | `medium` | Written notice required for termination exceeds `60 days`. |
| `RISK-RENEWAL-001` | `medium` | Automatic renewal clause detected in contract terms. |
| `RISK-WARRANTY-001` | `medium` | Hardware/software warranty duration is less than `12 months`. |
| `RISK-LIABILITY-001` | `low` | Specific liability limitations or damage caps present. |
