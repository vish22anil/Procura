export type EvaluationStatus =
  | 'not_started'
  | 'in_progress'
  | 'ready_for_review'
  | 'completed';

export type RequirementMatchStatus =
  | 'meets'
  | 'partially_meets'
  | 'does_not_meet'
  | 'unknown'
  | 'not_evaluated';

export type EvaluationDimension = 'commercial' | 'technical' | 'risk';

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface EvidenceCitation {
  id?: string;
  documentId?: string;
  documentName?: string;
  pageNumber?: number;
  page_number?: number;
  excerpt?: string;
  quoted_text?: string;
  confidenceScore?: number;
  confidence?: number;
  bbox?: BoundingBox;
  bounding_box?: BoundingBox;
  extractionMethod?: string;
  extraction_method?: string;
  extractedAt?: string;
}

export interface RequirementMatchResult {
  requirement_id: string;
  requirement_name: string;
  requirement_category?: string;
  importance: string;
  proposal_id: string;
  vendor_id: string;
  status: RequirementMatchStatus;
  score: number;
  reason: string;
  extracted_value?: string;
  target_value?: string;
  source_fact_id?: string;
  evidence_reference?: EvidenceCitation;
}

export interface RiskFindingModel {
  id?: string;
  project_id: string;
  vendor_id: string;
  proposal_id: string;
  rule_id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source_type: string;
  source_id?: string;
  evidence_reference?: EvidenceCitation;
}

export interface DimensionScoreData {
  dimension: string;
  score: number;
  max_score: number;
  weight: number;
  coverage_percentage: number;
  evaluated_count: number;
  total_count: number;
  unknown_count: number;
  critical_failures: number;
}

export interface VendorEvaluationModel {
  id?: string;
  project_id: string;
  vendor_id: string;
  vendor_name: string;
  proposal_id: string;
  overall_score: number;
  coverage_percentage: number;
  commercial_score: number;
  technical_score: number;
  risk_score: number;
  mandatory_failures: number;
  unknown_count: number;
  risk_count: number;
  ranking_eligible: boolean;
  rank?: number | null;
  status: string;
  decision_recommendation?: string;
  dimension_scores: Record<string, DimensionScoreData>;
  requirement_matches: RequirementMatchResult[];
  risk_findings: RiskFindingModel[];
  generated_at?: string;
}

export interface MultiVendorComparisonMatrix {
  project_id: string;
  project_name: string;
  total_vendors: number;
  evaluated_vendors: number;
  ranking_eligible_vendors: number;
  vendors: VendorEvaluationModel[];
  comparison_timestamp: string;
}

export interface VendorRequirementEvaluation {
  vendorId: string;
  vendorName: string;
  requirementId: string;
  matchStatus: RequirementMatchStatus;
  dimension?: EvaluationDimension;
  finding?: string;
  evidence?: EvidenceCitation;
  score?: number;
  evaluatedAt?: string;
}

export interface EvaluationSummary {
  projectId: string;
  status: EvaluationStatus;
  totalRequirements: number;
  evaluatedRequirements: number;
  vendorEvaluations: VendorRequirementEvaluation[];
  updatedAt: string;
}
