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
  excerpt?: string;
  confidenceScore?: number; // 0.0 to 1.0 (optional)
  bbox?: BoundingBox;
  extractedAt?: string;
}

export interface VendorRequirementEvaluation {
  vendorId: string;
  vendorName: string;
  requirementId: string;
  matchStatus: RequirementMatchStatus;
  dimension?: EvaluationDimension;
  finding?: string;
  evidence?: EvidenceCitation;
  score?: number; // Optional numeric score when populated by engine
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
