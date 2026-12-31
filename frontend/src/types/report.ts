import type { VendorEvaluationModel } from './evaluation';
export type ReportStatus =
  | 'draft'
  | 'ready'
  | 'generating'
  | 'generated'
  | 'failed';

export type ExportFormat = 'pdf' | 'csv' | 'json';

export type AuditEventType =
  | 'procurement_created'
  | 'requirement_created'
  | 'requirement_updated'
  | 'vendor_created'
  | 'proposal_uploaded'
  | 'proposal_processing_started'
  | 'proposal_document_extracted'
  | 'clause_segmentation_completed'
  | 'fact_extraction_completed'
  | 'proposal_processed'
  | 'proposal_processing_failed'
  | 'evaluation_started'
  | 'evaluation_completed'
  | 'evaluation_generated'
  | 'evidence_reviewed'
  | 'decision_finalized';

export interface AuditEvent {
  id: string;
  projectId: string;
  type: AuditEventType;
  actor: string;
  timestamp: string; // ISO 8601 string
  description: string;
  metadata?: Record<string, unknown>;
}

export interface ProvenanceRecord {
  actor: string;
  timestamp: string;
  source?: string;
  document?: string;
  page?: number;
  action: string;
}

export interface DecisionData {
  selected_vendor_id: string;
  selected_vendor_name: string;
  comment: string;
  reviewer: string;
  finalized_at: string;
}

export interface ExecutiveReportSummary {
  project_id: string;
  project_name: string;
  category: string;
  budget?: number | null;
  currency: string;
  deadline?: string | null;
  status: string;
  created_at: string;
  requirements_count: number;
  mandatory_requirements_count: number;
  vendors_count: number;
  proposals_count: number;
  processed_proposals_count: number;
  evaluation_status: string;
  vendors: VendorEvaluationModel[];
  review_summary: {
    total_findings: number;
    accepted_count: number;
    rejected_count: number;
    clarification_count: number;
    pending_count: number;
  };
  audit_events_count: number;
  decision?: DecisionData | null;
}

export interface ReportSummary {
  projectId: string;
  status: ReportStatus;
  generatedAt?: string;
  executiveSummary?: string;
  auditEventsCount: number;
}

export interface ReportExportRequest {
  projectId: string;
  format: ExportFormat;
  includeAuditTrail?: boolean;
  includeEvidenceCitations?: boolean;
}
