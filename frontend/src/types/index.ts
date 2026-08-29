export * from './health';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  badge?: string;
  active?: boolean;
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
