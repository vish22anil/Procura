import { useState, useEffect, useCallback } from 'react';
import { checkBackendHealth } from '../services/health';
import { HealthStatus, ConnectionState } from '../types/health';

interface UseHealthCheckResult {
  state: ConnectionState;
  health: HealthStatus | null;
  error: string | null;
  lastChecked: Date | null;
  refetch: () => Promise<void>;
}

export function useHealthCheck(pollIntervalMs: number = 10000): UseHealthCheckResult {
  const [state, setState] = useState<ConnectionState>('checking');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const data = await checkBackendHealth();
      setHealth(data);
      setState('connected');
      setError(null);
    } catch (err) {
      setHealth(null);
      setState('offline');
      setError(err instanceof Error ? err.message : 'Backend unreachable');
    } finally {
      setLastChecked(new Date());
    }
  }, []);

  useEffect(() => {
    fetchHealth();

    // Periodic polling to keep status real-time
    const interval = setInterval(fetchHealth, pollIntervalMs);
    return () => clearInterval(interval);
  }, [fetchHealth, pollIntervalMs]);

  return {
    state,
    health,
    error,
    lastChecked,
    refetch: fetchHealth,
  };
}
