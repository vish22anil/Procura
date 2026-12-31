import { apiFetch } from './api';
import { Proposal, CreateProposalInput } from '../types';

export function normalizeProposal(raw: any, vendorNameFallback?: string): Proposal {
  return {
    id: raw.id,
    projectId: raw.project_id,
    vendorId: raw.vendor_id,
    vendorName: vendorNameFallback || raw.vendor_name || 'Participating Supplier',
    fileName: raw.original_filename || raw.fileName,
    fileSize: raw.file_size !== undefined ? Number(raw.file_size) : raw.fileSize,
    fileType: raw.mime_type || raw.fileType || 'application/pdf',
    uploadedAt: raw.uploaded_at || raw.uploadedAt,
    processingStatus: raw.processing_status || raw.processingStatus || 'uploaded',
    notes: raw.notes,
    checksum: raw.checksum_sha256 || raw.checksum,
    pageCount: raw.page_count ?? undefined,
  };
}

/**
 * Production Proposal & Document Staging API Client
 */
export const proposalApiService = {
  async getProposals(projectId: string): Promise<Proposal[]> {
    const rawList = await apiFetch<any[]>(`/procurements/${projectId}/proposals`);
    return rawList.map((p) => normalizeProposal(p));
  },

  async getProposalById(proposalId: string): Promise<Proposal> {
    const raw = await apiFetch<any>(`/proposals/${proposalId}`);
    return normalizeProposal(raw);
  },

  async uploadProposal(projectId: string, input: CreateProposalInput): Promise<Proposal> {
    const formData = new FormData();
    formData.append('vendor_id', input.vendorId);
    if (input.notes) formData.append('notes', input.notes);
    if (input.file) {
      formData.append('file', input.file, input.fileName);
    }

    const raw = await apiFetch<any>(`/procurements/${projectId}/proposals`, {
      method: 'POST',
      body: formData,
    });
    return normalizeProposal(raw, input.vendorName);
  },

  async deleteProposal(projectId: string, proposalId: string): Promise<void> {
    await apiFetch<void>(`/procurements/${projectId}/proposals/${proposalId}`, {
      method: 'DELETE',
    });
  },
};
