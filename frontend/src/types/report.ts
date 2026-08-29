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
  | 'proposal_processed'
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
