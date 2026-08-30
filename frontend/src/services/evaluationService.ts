import { apiFetch } from './api';
import {
  EvaluationSummary,
  MultiVendorComparisonMatrix,
  RequirementMatchResult,
  VendorEvaluationModel,
  RiskFindingModel,
} from '../types';

/**
 * Interface contract for Procura Evaluation & Decision Intelligence API
 */
export interface EvaluationServiceContract {
  runEvaluation(projectId: string): Promise<MultiVendorComparisonMatrix>;
  getEvaluationSummary(projectId: string): Promise<EvaluationSummary | null>;
  getRequirementEvaluations(
    projectId: string,
    requirementId?: string,
    vendorId?: string
  ): Promise<RequirementMatchResult[]>;
  getVendorEvaluations(
    projectId: string,
    vendorId?: string
  ): Promise<VendorEvaluationModel[]>;
  getComparisonMatrix(projectId: string): Promise<MultiVendorComparisonMatrix>;
  getRisks(projectId: string, vendorId?: string, severity?: string): Promise<RiskFindingModel[]>;
}

/**
 * Production API Service Implementation
 * Calls backend endpoints:
 * - POST /api/v1/procurements/:projectId/evaluation/run
 * - GET /api/v1/procurements/:projectId/evaluation
 * - GET /api/v1/procurements/:projectId/evaluation/requirements
 * - GET /api/v1/procurements/:projectId/evaluation/vendors
 * - GET /api/v1/procurements/:projectId/evaluation/comparison
 * - GET /api/v1/procurements/:projectId/risks
 */
export const evaluationApiService: EvaluationServiceContract = {
  async runEvaluation(projectId: string): Promise<MultiVendorComparisonMatrix> {
    return await apiFetch<MultiVendorComparisonMatrix>(`/procurements/${projectId}/evaluation/run`, {
      method: 'POST',
    });
  },

  async getEvaluationSummary(projectId: string): Promise<EvaluationSummary | null> {
    return await apiFetch<EvaluationSummary>(`/procurements/${projectId}/evaluation`);
  },

  async getRequirementEvaluations(
    projectId: string,
    requirementId?: string,
    vendorId?: string
  ): Promise<RequirementMatchResult[]> {
    const params = new URLSearchParams();
    if (requirementId) params.append('requirement_id', requirementId);
    if (vendorId) params.append('vendor_id', vendorId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return await apiFetch<RequirementMatchResult[]>(
      `/procurements/${projectId}/evaluation/requirements${query}`
    );
  },

  async getVendorEvaluations(
    projectId: string,
    vendorId?: string
  ): Promise<VendorEvaluationModel[]> {
    const query = vendorId ? `?vendor_id=${vendorId}` : '';
    return await apiFetch<VendorEvaluationModel[]>(
      `/procurements/${projectId}/evaluation/vendors${query}`
    );
  },

  async getComparisonMatrix(projectId: string): Promise<MultiVendorComparisonMatrix> {
    return await apiFetch<MultiVendorComparisonMatrix>(`/procurements/${projectId}/evaluation/comparison`);
  },

  async getRisks(projectId: string, vendorId?: string, severity?: string): Promise<RiskFindingModel[]> {
    const params = new URLSearchParams();
    if (vendorId) params.append('vendor_id', vendorId);
    if (severity) params.append('severity', severity);
    const query = params.toString() ? `?${params.toString()}` : '';
    return await apiFetch<RiskFindingModel[]>(`/procurements/${projectId}/risks${query}`);
  },
};
