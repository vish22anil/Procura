import { apiFetch } from './api';
import { Proposal, CreateProposalInput } from '../types';

/**
 * Interface contract for future Procura Proposal & Document Ingestion API
 */
export interface ProposalServiceContract {
  getProposals(projectId: string): Promise<Proposal[]>;
  getProposalById(projectId: string, proposalId: string): Promise<Proposal | null>;
  uploadProposal(projectId: string, input: CreateProposalInput): Promise<Proposal>;
  deleteProposal(projectId: string, proposalId: string): Promise<{ success: boolean }>;
}

/**
 * Production API Service Implementation
 * Ready for future backend endpoints:
 * - GET    /api/v1/procurements/:projectId/proposals
 * - POST   /api/v1/procurements/:projectId/proposals (multipart/form-data)
 * - GET    /api/v1/procurements/:projectId/proposals/:proposalId
 * - DELETE /api/v1/procurements/:projectId/proposals/:proposalId
 */
export const proposalApiService: ProposalServiceContract = {
  async getProposals(projectId: string): Promise<Proposal[]> {
    return await apiFetch<Proposal[]>(`/procurements/${projectId}/proposals`);
  },

  async getProposalById(projectId: string, proposalId: string): Promise<Proposal | null> {
    return await apiFetch<Proposal>(`/procurements/${projectId}/proposals/${proposalId}`);
  },

  async uploadProposal(projectId: string, input: CreateProposalInput): Promise<Proposal> {
    // When backend is active, multipart/form-data will be used:
    const formData = new FormData();
    formData.append('vendorId', input.vendorId);
    if (input.notes) formData.append('notes', input.notes);
    if (input.file) formData.append('file', input.file);

    return await apiFetch<Proposal>(`/procurements/${projectId}/proposals`, {
      method: 'POST',
      body: formData,
      headers: {
        // Omitting Content-Type allows the browser to set multipart/form-data boundary automatically
      },
    });
  },

  async deleteProposal(projectId: string, proposalId: string): Promise<{ success: boolean }> {
    return await apiFetch<{ success: boolean }>(
      `/procurements/${projectId}/proposals/${proposalId}`,
      { method: 'DELETE' }
    );
  },
};
