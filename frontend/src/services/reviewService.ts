import { apiFetch } from './api';
import {
  ProposalFinding,
  EvidenceReference,
  ReviewAction,
  ClarificationRequest,
} from '../types';

/**
 * Interface contract for future Procura Human Review & Evidence Inspection API
 */
export interface ReviewServiceContract {
  getFindings(proposalId: string): Promise<ProposalFinding[]>;
  getEvidenceById(proposalId: string, evidenceId: string): Promise<EvidenceReference | null>;
  submitReview(
    proposalId: string,
    findingId: string,
    action: ReviewAction,
    notes?: string
  ): Promise<ProposalFinding>;
  submitClarification(
    proposalId: string,
    clarification: ClarificationRequest
  ): Promise<ClarificationRequest>;
}

/**
 * Production API Service Implementation
 * Ready for future backend endpoints:
 * - GET  /api/v1/proposals/:proposalId/findings
 * - GET  /api/v1/proposals/:proposalId/evidence/:evidenceId
 * - POST /api/v1/proposals/:proposalId/findings/:findingId/review
 * - POST /api/v1/proposals/:proposalId/clarifications
 */
export const reviewApiService: ReviewServiceContract = {
  async getFindings(proposalId: string): Promise<ProposalFinding[]> {
    return await apiFetch<ProposalFinding[]>(`/proposals/${proposalId}/findings`);
  },

  async getEvidenceById(
    proposalId: string,
    evidenceId: string
  ): Promise<EvidenceReference | null> {
    return await apiFetch<EvidenceReference>(`/proposals/${proposalId}/evidence/${evidenceId}`);
  },

  async submitReview(
    proposalId: string,
    findingId: string,
    action: ReviewAction,
    notes?: string
  ): Promise<ProposalFinding> {
    return await apiFetch<ProposalFinding>(
      `/proposals/${proposalId}/findings/${findingId}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ action, notes }),
      }
    );
  },

  async submitClarification(
    proposalId: string,
    clarification: ClarificationRequest
  ): Promise<ClarificationRequest> {
    return await apiFetch<ClarificationRequest>(
      `/proposals/${proposalId}/clarifications`,
      {
        method: 'POST',
        body: JSON.stringify(clarification),
      }
    );
  },
};
