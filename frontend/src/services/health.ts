import { apiFetch } from './api';
import { HealthStatus } from '../types/health';

/**
 * Calls backend GET /api/v1/health
 * Returns structured health response or throws ApiError
 */
export async function checkBackendHealth(): Promise<HealthStatus> {
  return await apiFetch<HealthStatus>('/health');
}
