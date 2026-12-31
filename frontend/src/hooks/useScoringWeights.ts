import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

export interface ScoringWeights {
  technical_weight: number;
  commercial_weight: number;
  risk_weight: number;
  min_coverage: number;
}

/** The scoring weights saved on the Settings page. Null until they are loaded. */
export function useScoringWeights(): ScoringWeights | null {
  const [weights, setWeights] = useState<ScoringWeights | null>(null);

  useEffect(() => {
    apiFetch<ScoringWeights>('/settings/scoring')
      .then(setWeights)
      .catch((err) => console.warn('[Procura API] Scoring weights not loaded:', err));
  }, []);

  return weights;
}

export const percent = (value: number | undefined) => (value === undefined ? '—' : `${value}%`);
