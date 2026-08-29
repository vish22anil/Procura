import { apiFetch } from './api';
import {
  ProcurementProject,
  CreateProcurementInput,
  Requirement,
  CreateRequirementInput,
  Vendor,
  CreateVendorInput,
} from '../types';

/**
 * Interface contract for Procura Procurement API service
 * Defines standard signatures for future backend integration.
 */
export interface ProcurementServiceContract {
  getProcurements(): Promise<ProcurementProject[]>;
  getProcurementById(id: string): Promise<ProcurementProject | null>;
  createProcurement(input: CreateProcurementInput): Promise<ProcurementProject>;
  getRequirements(projectId: string): Promise<Requirement[]>;
  createRequirement(input: CreateRequirementInput): Promise<Requirement>;
  getVendors(projectId: string): Promise<Vendor[]>;
  createVendor(input: CreateVendorInput): Promise<Vendor>;
}

/**
 * Production API Service Implementation
 * Ready for future backend endpoints:
 * - GET  /api/v1/procurements
 * - POST /api/v1/procurements
 * - GET  /api/v1/procurements/:id
 * - GET  /api/v1/procurements/:id/requirements
 * - POST /api/v1/procurements/:id/requirements
 * - GET  /api/v1/procurements/:id/vendors
 * - POST /api/v1/procurements/:id/vendors
 */
export const procurementApiService: ProcurementServiceContract = {
  async getProcurements(): Promise<ProcurementProject[]> {
    // Ready for GET /procurements when backend endpoint is live
    return await apiFetch<ProcurementProject[]>('/procurements');
  },

  async getProcurementById(id: string): Promise<ProcurementProject | null> {
    return await apiFetch<ProcurementProject>(`/procurements/${id}`);
  },

  async createProcurement(input: CreateProcurementInput): Promise<ProcurementProject> {
    return await apiFetch<ProcurementProject>('/procurements', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getRequirements(projectId: string): Promise<Requirement[]> {
    return await apiFetch<Requirement[]>(`/procurements/${projectId}/requirements`);
  },

  async createRequirement(input: CreateRequirementInput): Promise<Requirement> {
    return await apiFetch<Requirement>(`/procurements/${input.projectId}/requirements`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getVendors(projectId: string): Promise<Vendor[]> {
    return await apiFetch<Vendor[]>(`/procurements/${projectId}/vendors`);
  },

  async createVendor(input: CreateVendorInput): Promise<Vendor> {
    return await apiFetch<Vendor>(`/procurements/${input.projectId}/vendors`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
};
