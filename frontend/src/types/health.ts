export interface HealthStatus {
  status: string;
  service: string;
  environment: string;
  version: string;
  timestamp: string;
}

export type ConnectionState = 'connected' | 'offline' | 'checking';
