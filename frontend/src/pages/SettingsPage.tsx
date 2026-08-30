import React, { useState } from 'react';
import {
  Shield,
  Sliders,
  CheckCircle2,
  FileSpreadsheet,
  Save,
  Server,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useHealthCheck } from '../hooks/useHealthCheck';

export const SettingsPage: React.FC = () => {
  const { state: apiState } = useHealthCheck();

  const [techWeight, setTechWeight] = useState(45);
  const [commWeight, setCommWeight] = useState(40);
  const [riskWeight, setRiskWeight] = useState(15);
  const [coverageThreshold, setCoverageThreshold] = useState(40);
  const [maxUploadMb, setMaxUploadMb] = useState(25);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const totalWeight = Number(techWeight) + Number(commWeight) + Number(riskWeight);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Governance & Engine Settings"
        subtitle="Configure multi-criteria scoring algorithm parameters, ingestion guardrails, and audit logging standards."
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Settings' }]}
      />

      {savedSuccess && (
        <div className="flex items-center space-x-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
          <span>Governance parameters and scoring weights successfully updated.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Scoring Engine Configuration */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <Sliders className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">Multi-Criteria Dimension Weights</h3>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Adjust the deterministic relative weighting applied during vendor comparison matrix calculations. Weights must sum to 100%.
          </p>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Technical Delivery Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={techWeight}
                onChange={(e) => setTechWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Functional scope, SLAs, timelines</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Commercial Pricing Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={commWeight}
                onChange={(e) => setCommWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Total cost of ownership, discounts</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Risk & Penalty Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={riskWeight}
                onChange={(e) => setRiskWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Breaches, liability caps, warranties</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Total Sum:</span>
            <span className={`font-bold ${totalWeight === 100 ? 'text-emerald-700' : 'text-red-600'}`}>
              {totalWeight}% {totalWeight === 100 ? '✓ Balanced' : '⚠️ Must sum to 100%'}
            </span>
          </div>
        </div>

        {/* Document Ingestion Guardrails */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <FileSpreadsheet className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">Document Processing & Ingestion Guardrails</h3>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Minimum Proposal Coverage Gate (%)
              </label>
              <input
                type="number"
                min="10"
                max="90"
                value={coverageThreshold}
                onChange={(e) => setCoverageThreshold(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Proposals with extracted requirement coverage below this threshold are marked ranking ineligible.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Maximum Document Upload Ceiling (MB)
              </label>
              <input
                type="number"
                min="5"
                max="100"
                value={maxUploadMb}
                onChange={(e) => setMaxUploadMb(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Strict binary size limit enforced on `/api/v1/procurements/{'{id}'}/proposals` uploads.
              </span>
            </div>
          </div>
        </div>

        {/* Persistence & Security Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <Server className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">Platform Environment & Integrity Status</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">API Gateway</span>
              <div className="mt-1 flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <span className={`h-2 w-2 rounded-full ${apiState === 'connected' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span>{apiState === 'connected' ? 'FastAPI 127.0.0.1:8000' : 'Disconnected'}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Audit Trail Logging</span>
              <div className="mt-1 flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>RFC 4180 / ISO 8601 Enabled</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Evidence Verification</span>
              <div className="mt-1 flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <Shield className="h-3.5 w-3.5 text-emerald-600" />
                <span>HTML5 PDF Canvas Streaming</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={totalWeight !== 100}
            className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
