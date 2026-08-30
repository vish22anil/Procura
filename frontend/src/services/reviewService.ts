import { apiFetch } from './api';
import {
  ProposalFinding,
  ReviewAction,
  ClarificationRequest,
} from '../types';

export function normalizeFinding(raw: any): ProposalFinding {
  return {
    id: raw.id,
    proposalId: raw.proposal_id,
    requirementId: raw.requirement_id,
    type: raw.finding_type || 'compliance',
    title: raw.title,
    description: raw.description,
    status: raw.status || 'pending',
    reviewedBy: raw.reviewed_by,
    reviewedAt: raw.reviewed_at,
    reviewNotes: raw.review_notes,
    evidenceReferences: (raw.evidence_references || []).map((e: any) => ({
      id: e.id,
      documentId: e.proposal_id,
      pageNumber: e.page_number,
      quotedText: e.quoted_text,
      boundingBox: e.bounding_box,
      confidence: e.confidence,
      extractionMethod: e.extraction_method,
      checksum: e.checksum_sha256,
    })),
  };
}

/**
 * Production Human Review & Clarifications API Client
 */
export const reviewApiService = {
  async getFindings(proposalId: string): Promise<ProposalFinding[]> {
    const rawList = await apiFetch<any[]>(`/proposals/${proposalId}/findings`);
    return rawList.map(normalizeFinding);
  },

  async submitReview(
    proposalId: string,
    findingId: string,
    action: ReviewAction,
    reviewer: string = 'lead_procurement_officer',
    comment?: string
  ): Promise<any> {
    return await apiFetch<any>(
      `/proposals/${proposalId}/findings/${findingId}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ action, reviewer, comment }),
      }
    );
  },

  async submitClarification(
    proposalId: string,
    clarification: ClarificationRequest
  ): Promise<ClarificationRequest> {
    const payload = {
      project_id: clarification.proposalId, // context will supply
      proposal_id: proposalId,
      vendor_id: clarification.vendorId,
      requirement_id: clarification.requirementId || null,
      finding_id: clarification.findingId || null,
      subject: clarification.question.substring(0, 80),
      message: `${clarification.question}${clarification.additionalContext ? `\n\nContext: ${clarification.additionalContext}` : ''}`,
      status: 'draft',
      created_by: 'procurement_officer',
    };

    const raw = await apiFetch<any>(`/proposals/${proposalId}/clarifications`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return {
      id: raw.id,
      proposalId: raw.proposal_id,
      vendorId: raw.vendor_id,
      vendorName: clarification.vendorName,
      requirementId: raw.requirement_id,
      findingId: raw.finding_id,
      question: raw.message,
      status: raw.status,
      createdAt: raw.created_at,
    };
  },
};
