import { apiFetch } from './api';
import {
  ReportSummary,
  AuditEvent,
  ReportExportRequest,
} from '../types';

/**
 * Interface contract for future Procura Executive Reporting & Audit Provenance API
 */
export interface ReportServiceContract {
  getReportSummary(projectId: string): Promise<ReportSummary | null>;
  getAuditEvents(projectId: string): Promise<AuditEvent[]>;
  requestExport(request: ReportExportRequest): Promise<{ reportId: string; downloadUrl: string }>;
  getReportById(projectId: string, reportId: string): Promise<Blob>;
}

/**
 * Production API Service Implementation
 * Ready for future backend endpoints:
 * - GET  /api/v1/procurements/:projectId/reports/summary
 * - GET  /api/v1/procurements/:projectId/audit
 * - POST /api/v1/procurements/:projectId/reports/export
 * - GET  /api/v1/procurements/:projectId/reports/:reportId
 */
export const reportApiService: ReportServiceContract = {
  async getReportSummary(projectId: string): Promise<ReportSummary | null> {
    return await apiFetch<ReportSummary>(`/procurements/${projectId}/reports/summary`);
  },

  async getAuditEvents(projectId: string): Promise<AuditEvent[]> {
    return await apiFetch<AuditEvent[]>(`/procurements/${projectId}/audit`);
  },

  async requestExport(
    request: ReportExportRequest
  ): Promise<{ reportId: string; downloadUrl: string }> {
    return await apiFetch<{ reportId: string; downloadUrl: string }>(
      `/procurements/${request.projectId}/reports/export`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );
  },

  async getReportById(projectId: string, reportId: string): Promise<Blob> {
    return await apiFetch<Blob>(`/procurements/${projectId}/reports/${reportId}`);
  },
};
