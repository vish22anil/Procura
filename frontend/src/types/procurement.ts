export const PROCUREMENT_CATEGORIES = [
  'Raw Materials',
  'Machine Parts',
  'Automotive Components',
  'Tooling & Dies',
  'Machinery & Equipment',
  'Maintenance (MRO)',
  'Packaging',
  'Logistics',
  'IT & Software',
  'Other',
] as const;

export type ProcurementCategory = (typeof PROCUREMENT_CATEGORIES)[number];

export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ProjectStatus =
  | 'Draft'
  | 'Active'
  | 'Under Review'
  | 'Completed'
  | 'Archived'
  | 'Awarded'
  | 'awarded';

export interface ProcurementProject {
  id: string;
  name: string;
  description?: string;
  category: ProcurementCategory;
  budget?: number | null;
  currency: Currency;
  deadline?: string | null;
  evaluationObjective?: string | null;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  requirementsCount?: number;
  vendorsCount?: number;
  proposalsCount?: number;
}

export interface CreateProcurementInput {
  name: string;
  description?: string;
  category: ProcurementCategory;
  budget?: number | null;
  currency: Currency;
  deadline?: string | null;
  evaluationObjective?: string | null;
}
