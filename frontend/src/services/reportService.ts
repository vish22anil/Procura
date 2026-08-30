import { apiFetch } from './api';
import {
  AuditEvent,
  AuditEventType,
  ReportExportRequest,
  ExecutiveReportSummary,
  DecisionData,
} from '../types';

export function normalizeAuditEvent(raw: any): AuditEvent {
  return {
    id: raw.id,
    projectId: raw.project_id,
    type: (raw.event_type || 'procurement_created') as AuditEventType,
    actor: raw.actor_id || 'system',
    timestamp: raw.timestamp,
    description: raw.description,
    metadata: raw.metadata_json || undefined,
  };
}

/**
 * Production Reporting, Decision Governance & Audit Provenance API Client
 */
export const reportApiService = {
  async getExecutiveReportSummary(projectId: string): Promise<ExecutiveReportSummary> {
    return await apiFetch<ExecutiveReportSummary>(`/procurements/${projectId}/reports/summary`);
  },

  async finalizeDecision(
    projectId: string,
    selectedVendorId: string,
    comment: string,
    reviewer: string = 'chief_procurement_officer'
  ): Promise<DecisionData> {
    return await apiFetch<DecisionData>(`/procurements/${projectId}/decision`, {
      method: 'POST',
      body: JSON.stringify({
        selected_vendor_id: selectedVendorId,
        comment,
        reviewer,
      }),
    });
  },

  async getAuditEvents(projectId: string, eventType?: string): Promise<AuditEvent[]> {
    const query = eventType ? `?event_type=${encodeURIComponent(eventType)}` : '';
    const rawList = await apiFetch<any[]>(`/procurements/${projectId}/audit${query}`);
    return rawList.map(normalizeAuditEvent);
  },

  async exportAuditTrail(projectId: string, format: 'csv' | 'json'): Promise<void> {
    const url = `/api/v1/procurements/${projectId}/audit/export?format=${format}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit_trail_${projectId}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  async exportProjectData(projectId: string): Promise<void> {
    const url = `/api/v1/procurements/${projectId}/export`;
    const link = document.createElement('a');
    link.href = url;
    link.download = `procurement_project_${projectId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  async requestExport(
    request: ReportExportRequest
  ): Promise<{ reportId: string; downloadUrl: string }> {
    return {
      reportId: `rep-${Date.now()}`,
      downloadUrl: `/procurement/${request.projectId}/reports/preview`,
    };
  },
};
