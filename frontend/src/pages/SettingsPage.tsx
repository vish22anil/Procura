import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const FIELDS = [
  ['technical_weight', 'Technical weight (%)'],
  ['commercial_weight', 'Commercial weight (%)'],
  ['risk_weight', 'Risk weight (%)'],
  ['min_coverage', 'Minimum coverage to be ranked (%)'],
] as const;

type Weights = Record<(typeof FIELDS)[number][0], number>;

export const SettingsPage: React.FC = () => {
  const [weights, setWeights] = useState<Weights | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<Weights>('/settings/scoring').then(setWeights).catch((e) => setError(e.message));
  }, []);

  if (!weights) return <p className="text-sm text-slate-500">{error || 'Loading…'}</p>;

  const total = weights.technical_weight + weights.commercial_weight + weights.risk_weight;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await apiFetch('/settings/scoring', { method: 'PUT', body: JSON.stringify(weights) });
      setMessage('Saved. Run the evaluation again to apply the new weights.');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <form onSubmit={save} className="card max-w-xl space-y-4">
      <h2 className="font-semibold">Scoring weights for PDF proposals</h2>
      {FIELDS.map(([key, label]) => (
        <label key={key} className="block text-sm font-medium text-slate-700">
          {label}
          <input
            type="number"
            min="0"
            max="100"
            required
            className="input mt-1"
            value={weights[key]}
            onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) })}
          />
        </label>
      ))}
      <p className={`text-sm ${total === 100 ? 'text-procura-800' : 'text-red-700'}`}>Weights total: {total}%</p>
      {message && <p role="status" className="text-sm text-procura-800">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn-primary" disabled={total !== 100}>Save</button>
    </form>
  );
};
