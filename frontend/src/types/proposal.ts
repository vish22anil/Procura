export type ProposalProcessingStatus =
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'analyzed'
  | 'needs_review'
  | 'failed'
  | 'evaluated';

export interface Proposal {
  id: string;
  projectId: string;
  vendorId: string;
  vendorName: string;
  fileName: string;
  fileSize: number; // Size in bytes
  fileType: string; // e.g. 'application/pdf'
  uploadedAt: string; // ISO 8601 string
  processingStatus: ProposalProcessingStatus;
  notes?: string;
  checksum?: string;
  pageCount?: number;
}

export interface CreateProposalInput {
  projectId: string;
  vendorId: string;
  vendorName: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  notes?: string;
  file?: File;
}

/**
 * Global Frontend File Upload Configuration Constants
 */
export const MAX_PROPOSAL_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_PROPOSAL_FILE_SIZE_LABEL = '25 MB';
export const ALLOWED_PROPOSAL_MIME_TYPES = ['application/pdf'];
export const ALLOWED_PROPOSAL_EXTENSIONS = ['.pdf'];
