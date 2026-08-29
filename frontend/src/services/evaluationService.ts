import { apiFetch } from './api';
import {
  EvaluationSummary,
  VendorRequirementEvaluation,
  EvaluationDimension,
} from '../types';

/**
 * Interface contract for future Procura Evaluation & Decision Intelligence API
 */
export interface EvaluationServiceContract {
  getEvaluationSummary(projectId: string): Promise<EvaluationSummary | null>;
  getRequirementEvaluations(
    projectId: string,
    requirementId?: string
  ): Promise<VendorRequirementEvaluation[]>;
  getVendorEvaluations(
    projectId: string,
    vendorId?: string
  ): Promise<VendorRequirementEvaluation[]>;
  getComparisonMatrix(projectId: string): Promise<{
    projectId: string;
    dimensionSummaries: Record<EvaluationDimension, { status: string; notes?: string }>;
    matrix: VendorRequirementEvaluation[];
  }>;
}

/**
 * Production API Service Implementation
 * Ready for future backend endpoints:
 * - GET /api/v1/procurements/:projectId/evaluation
 * - GET /api/v1/procurements/:projectId/evaluation/requirements
 * - GET /api/v1/procurements/:projectId/evaluation/vendors
 * - GET /api/v1/procurements/:projectId/evaluation/comparison
 */
export const evaluationApiService: EvaluationServiceContract = {
  async getEvaluationSummary(projectId: string): Promise<EvaluationSummary | null> {
    return await apiFetch<EvaluationSummary>(`/procurements/${projectId}/evaluation`);
  },

  async getRequirementEvaluations(
    projectId: string,
    requirementId?: string
  ): Promise<VendorRequirementEvaluation[]> {
    const query = requirementId ? `?requirementId=${requirementId}` : '';
    return await apiFetch<VendorRequirementEvaluation[]>(
      `/procurements/${projectId}/evaluation/requirements${query}`
    );
  },

  async getVendorEvaluations(
    projectId: string,
    vendorId?: string
  ): Promise<VendorRequirementEvaluation[]> {
    const query = vendorId ? `?vendorId=${vendorId}` : '';
    return await apiFetch<VendorRequirementEvaluation[]>(
      `/procurements/${projectId}/evaluation/vendors${query}`
    );
  },

  async getComparisonMatrix(projectId: string): Promise<{
    projectId: string;
    dimensionSummaries: Record<EvaluationDimension, { status: string; notes?: string }>;
    matrix: VendorRequirementEvaluation[];
  }> {
    return await apiFetch<{
      projectId: string;
      dimensionSummaries: Record<EvaluationDimension, { status: string; notes?: string }>;
      matrix: VendorRequirementEvaluation[];
    }>(`/procurements/${projectId}/evaluation/comparison`);
  },
};
