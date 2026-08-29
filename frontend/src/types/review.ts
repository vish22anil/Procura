import { BoundingBox } from './evaluation';

export type ReviewStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'clarification_requested';

export type ReviewAction = 'accept' | 'reject' | 'request_clarification';

export type ExtractionMethod =
  | 'ocr_table_parser'
  | 'clause_extractor'
  | 'semantic_matching'
  | 'manual_annotator';

export interface EvidenceReference {
  id: string;
  documentId: string;
  documentName?: string;
  pageNumber?: number;
  quotedText?: string;
  boundingBox?: BoundingBox;
  confidence?: number; // 0.0 to 1.0
  extractionMethod?: ExtractionMethod;
  checksum?: string;
}

export interface ProposalFinding {
  id: string;
  proposalId: string;
  requirementId?: string;
  requirementName?: string;
  type: 'compliance' | 'pricing' | 'sla' | 'risk' | 'deviation';
  title: string;
  description: string;
  status: ReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  evidenceReferences: EvidenceReference[];
}

export interface ClarificationRequest {
  id?: string;
  proposalId: string;
  vendorId: string;
  vendorName: string;
  requirementId?: string;
  requirementName?: string;
  findingId?: string;
  question: string;
  additionalContext?: string;
  status?: 'draft' | 'sent' | 'responded';
  createdAt?: string;
}

export interface ReviewSummaryData {
  totalFindings: number | null;
  pendingCount: number | null;
  acceptedCount: number | null;
  rejectedCount: number | null;
  clarificationsCount: number | null;
}
