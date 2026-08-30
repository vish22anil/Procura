# Evaluation & Comparison Matrix API

## Overview
The Evaluation API orchestrates deterministic requirement matching against extracted proposal facts, evaluates explicit contractual risk rules, calculates dimensional weighted scores (Commercial, Technical, Risk), determines ranking eligibility, and produces side-by-side vendor comparison matrices grounded in verified typography bounding boxes.

---

### 1. Run Procurement Evaluation

- **Endpoint**: `POST /api/v1/procurements/{project_id}/evaluation/run`
- **Description**: Triggers idempotent criteria matching, risk detection, and multi-criteria weighted scoring across all staged vendor proposals for a project. Automatically persists `RequirementEvaluation`, `VendorEvaluation`, `RiskFinding`, and `ProposalFinding` entities for the Human Review workspace.

#### Response (`HTTP 200 OK`)
```json
{
  "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
  "project_name": "Global SIEM Modernization",
  "total_vendors": 3,
  "evaluated_vendors": 3,
  "ranking_eligible_vendors": 2,
  "vendors": [
    {
      "id": "e1f2a3b4-0001-49e0-8112-9c3f25d84a01",
      "project_id": "7a9b0c2e-4f31-48e0-bb12-9c3f25d84a11",
      "vendor_id": "v1a2b3c4-0001-49e0-8112-9c3f25d84a01",
      "vendor_name": "CloudScale Systems",
      "proposal_id": "p1b2c3d4-0001-49e0-8112-9c3f25d84a10",
      "overall_score": 96.4,
      "coverage_percentage": 100.0,
      "commercial_score": 100.0,
      "technical_score": 95.0,
      "risk_score": 100.0,
      "mandatory_failures": 0,
      "unknown_count": 0,
      "risk_count": 0,
      "ranking_eligible": true,
      "rank": 1,
      "status": "completed",
      "decision_recommendation": "recommended",
      "dimension_scores": {
        "commercial": { "score": 100.0, "coverage_percentage": 100.0 },
        "technical": { "score": 95.0, "coverage_percentage": 100.0 },
        "risk": { "score": 100.0, "coverage_percentage": 100.0 }
      },
      "requirement_matches": [
        {
          "requirement_id": "c1f2e3d4-0001-4a5b-8c9d-112233445566",
          "requirement_name": "Production Availability SLA",
          "importance": "Mandatory",
          "status": "meets",
          "score": 1.0,
          "extracted_value": "99.95% monthly availability",
          "target_value": ">= 99.9 %",
          "reason": "Vendor SLA of 99.95% satisfies the required minimum of 99.9%.",
          "evidence_reference": {
            "page_number": 3,
            "quoted_text": "Vendor guarantees monthly availability of 99.95%",
            "bounding_box": { "x1": 54.0, "y1": 210.0, "x2": 520.0, "y2": 245.0 },
            "confidence": 0.95,
            "extraction_method": "deterministic_rule_engine"
          }
        }
      ],
      "risk_findings": []
    }
  ],
  "comparison_timestamp": "2026-08-30T12:00:00Z"
}
```

---

### 2. Get Vendor Comparison Matrix

- **Endpoint**: `GET /api/v1/procurements/{project_id}/evaluation/comparison`
- **Description**: Returns the side-by-side multi-vendor scorecard and requirement matrix. Automatically evaluates if not previously cached.

---

### 3. Get Requirement-Level Evaluations

- **Endpoint**: `GET /api/v1/procurements/{project_id}/evaluation/requirements`
- **Parameters**:
  - `requirement_id` (*UUID*, optional query): Filter by specific requirement.
  - `vendor_id` (*UUID*, optional query): Filter by specific vendor.
- **Description**: Returns granular match results with physical document page numbers and bounding box citations.

---

### 4. Get Deterministic Risk Findings

- **Endpoint**: `GET /api/v1/procurements/{project_id}/risks`
- **Parameters**:
  - `vendor_id` (*UUID*, optional query): Filter by vendor.
  - `severity` (*string*, optional query): Filter by `critical`, `high`, `medium`, `low`.
- **Description**: Lists all contract risks (e.g. `RISK-MANDATORY-001`, `RISK-PAYMENT-001`, `RISK-RENEWAL-001`).

---

## 5. Scoring & Eligibility Rules

### Dimension Weights
- **Technical Dimension**: `45%`
- **Commercial Dimension**: `40%`
- **Risk Dimension**: `15%`

### Criteria Importance Weights
- **Mandatory**: Weight = `4.0` (Zero-tolerance: failure sets `ranking_eligible = false`)
- **Important / High**: Weight = `3.0`
- **Medium**: Weight = `2.0`
- **Low / Optional**: Weight = `1.0`

### Coverage & Unknown Isolation
$$\text{Coverage \%} = \frac{\sum_{\text{Evaluated}} \text{Weight}}{\sum_{\text{All}} \text{Weight}} \times 100$$
Requirements with missing evidence are tagged as `unknown` and excluded from score denominators to prevent false precision. If $\text{Coverage \%} < 50.0\%$, the vendor is marked `ranking_eligible = false` and `decision_recommendation = "requires_human_review"`.
