import { apiFetch } from './api';
import {
  ProcurementProject,
  CreateProcurementInput,
  Requirement,
  CreateRequirementInput,
  Vendor,
  CreateVendorInput,
  ProposalStatus,
} from '../types';

// Helper normalizers between Backend snake_case and Frontend camelCase
export function normalizeProject(raw: any): ProcurementProject {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    category: raw.category,
    budget: raw.budget !== null && raw.budget !== undefined ? Number(raw.budget) : undefined,
    currency: raw.currency || 'USD',
    deadline: raw.deadline ? String(raw.deadline) : undefined,
    evaluationObjective: raw.evaluation_objective,
    status: raw.status || 'Draft',
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    requirementsCount: raw.requirements_count ?? 0,
    vendorsCount: raw.vendors_count ?? 0,
    proposalsCount: raw.proposals_count ?? 0,
  };
}

export function normalizeRequirement(raw: any): Requirement {
  return {
    id: raw.id,
    projectId: raw.project_id,
    name: raw.name,
    description: raw.description,
    category: raw.category || 'General Specification',
    importance: raw.importance || 'Mandatory',
    createdAt: raw.created_at,
  };
}

export function normalizeVendor(raw: any): Vendor {
  let status: ProposalStatus = 'No proposal';
  if (raw.proposal_status === 'submitted' || raw.proposal_status === 'Submitted') {
    status = 'Submitted';
  } else if (raw.proposal_status === 'under_review' || raw.proposal_status === 'Under Review') {
    status = 'Under Review';
  } else if (raw.proposal_status === 'evaluated' || raw.proposal_status === 'Evaluated') {
    status = 'Evaluated';
  }

  return {
    id: raw.id,
    projectId: raw.project_id,
    name: raw.name,
    contactEmail: raw.email,
    website: raw.website,
    description: raw.description,
    proposalStatus: status,
    createdAt: raw.created_at,
  };
}

export interface WorkspaceSummary {
  projectId: string;
  projectName: string;
  requirementsCount: number;
  vendorsCount: number;
  proposalsCount: number;
  evaluatedProposalsCount: number;
  pendingReviewsCount: number;
}

/**
 * Production Procurement API Client
 */
export const procurementApiService = {
  async getProcurements(statusFilter?: string): Promise<ProcurementProject[]> {
    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
    const rawList = await apiFetch<any[]>(`/procurements${query}`);
    return rawList.map(normalizeProject);
  },

  async getProcurementById(id: string): Promise<ProcurementProject> {
    const raw = await apiFetch<any>(`/procurements/${id}`);
    return normalizeProject(raw);
  },

  async createProcurement(input: CreateProcurementInput): Promise<ProcurementProject> {
    const payload = {
      name: input.name,
      description: input.description,
      category: input.category,
      budget: input.budget,
      currency: input.currency || 'USD',
      deadline: input.deadline || null,
      evaluation_objective: input.evaluationObjective || null,
      status: 'Draft',
    };
    const raw = await apiFetch<any>('/procurements', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeProject(raw);
  },

  async updateProcurement(id: string, updates: Partial<CreateProcurementInput>): Promise<ProcurementProject> {
    const payload: any = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.budget !== undefined) payload.budget = updates.budget;
    if (updates.currency !== undefined) payload.currency = updates.currency;
    if (updates.deadline !== undefined) payload.deadline = updates.deadline;
    if (updates.evaluationObjective !== undefined) payload.evaluation_objective = updates.evaluationObjective;

    const raw = await apiFetch<any>(`/procurements/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return normalizeProject(raw);
  },

  async deleteProcurement(id: string): Promise<void> {
    await apiFetch<void>(`/procurements/${id}`, {
      method: 'DELETE',
    });
  },

  async getWorkspaceSummary(projectId: string): Promise<WorkspaceSummary> {
    const raw = await apiFetch<any>(`/procurements/${projectId}/summary`);
    return {
      projectId: raw.project_id,
      projectName: raw.project_name,
      requirementsCount: raw.requirements_count,
      vendorsCount: raw.vendors_count,
      proposalsCount: raw.proposals_count,
      evaluatedProposalsCount: raw.evaluated_proposals_count,
      pendingReviewsCount: raw.pending_reviews_count,
    };
  },

  async getRequirements(projectId: string): Promise<Requirement[]> {
    const rawList = await apiFetch<any[]>(`/procurements/${projectId}/requirements`);
    return rawList.map(normalizeRequirement);
  },

  async createRequirement(input: CreateRequirementInput): Promise<Requirement> {
    const payload = {
      project_id: input.projectId,
      name: input.name,
      description: input.description || null,
      category: input.category || 'General Specification',
      importance: input.importance || 'Mandatory',
      acceptance_criteria: input.description || null,
    };
    const raw = await apiFetch<any>(`/procurements/${input.projectId}/requirements`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeRequirement(raw);
  },

  async deleteRequirement(projectId: string, requirementId: string): Promise<void> {
    await apiFetch<void>(`/procurements/${projectId}/requirements/${requirementId}`, {
      method: 'DELETE',
    });
  },

  async getVendors(projectId: string): Promise<Vendor[]> {
    const rawList = await apiFetch<any[]>(`/procurements/${projectId}/vendors`);
    return rawList.map(normalizeVendor);
  },

  async createVendor(input: CreateVendorInput): Promise<Vendor> {
    const payload = {
      project_id: input.projectId,
      name: input.name,
      contact_person: null,
      email: input.contactEmail || null,
      phone: null,
      website: input.website || null,
      description: input.description || null,
      proposal_status: 'No proposal',
    };
    const raw = await apiFetch<any>(`/procurements/${input.projectId}/vendors`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeVendor(raw);
  },

  async deleteVendor(projectId: string, vendorId: string): Promise<void> {
    await apiFetch<void>(`/procurements/${projectId}/vendors/${vendorId}`, {
      method: 'DELETE',
    });
  },
};
