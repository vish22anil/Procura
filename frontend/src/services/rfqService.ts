import { apiFetch } from './api';
import { PortalView, Rfq, Task } from '../types';

const post = <T>(url: string, body?: unknown) =>
  apiFetch<T>(url, { method: 'POST', body: JSON.stringify(body ?? {}) });

export const rfqService = {
  list: () => apiFetch<Rfq[]>('/rfqs'),
  get: (id: string) => apiFetch<Rfq>(`/rfqs/${id}`),
  create: (body: unknown) => post<Rfq & { links: Record<string, string> }>('/rfqs', body),
  renewLink: (rfqId: string, supplierId: string) =>
    post<{ token: string }>(`/rfqs/${rfqId}/suppliers/${supplierId}/link`),
  approve: (rfqId: string, supplierId: string, justification: string) =>
    post<Rfq>(`/rfqs/${rfqId}/approve`, { supplier_id: supplierId, justification }),
  tasks: () => apiFetch<Task[]>('/tasks'),
  verifyAudit: (projectId: string) =>
    apiFetch<{ intact: boolean; checked: number; broken_at: number | null }>(
      `/procurements/${projectId}/audit/verify`
    ),
  openEnquiry: (token: string) => apiFetch<PortalView>(`/portal/${token}`),
  submitQuotation: (token: string, body: unknown) => post<PortalView>(`/portal/${token}/quotation`, body),
};

export const quoteLink = (token: string) => `${window.location.origin}/quote/${token}`;

/** Whole amounts, such as budgets, without paise. */
export const formatBudget = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
