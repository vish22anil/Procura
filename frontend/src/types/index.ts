export * from './health';
export * from './procurement';
export * from './requirement';
export * from './vendor';
export * from './proposal';
export * from './evaluation';
export * from './report';
export * from './review';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
  active?: boolean;
  inDev?: boolean;
}

export interface MetricCardData {
  id: string;
  label: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  description: string;
  isPlaceholder: boolean;
}
export * from './rfq';
