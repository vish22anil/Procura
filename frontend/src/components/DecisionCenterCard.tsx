import React from 'react';
import { Gavel, Clock, ShieldCheck } from 'lucide-react';

export const DecisionCenterCard: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-900 text-white flex items-center justify-center shadow-xs">
            <Gavel className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Procurement Decision Center</h3>
            <p className="text-xs text-slate-500">
              Audit-ready evaluation summary, vendor scoring matrix, and award governance
            </p>
          </div>
        </div>

        <span className="inline-flex items-center text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
          <Clock className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
          Status: Pending Evaluation
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
          <span className="font-semibold text-slate-700 block">1. Extraction & Verification</span>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            All proposal documents must complete OCR parsing and mandatory requirement mapping.
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
          <span className="font-semibold text-slate-700 block">2. Weighted Evaluation</span>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Deterministic commercial calculations combined with technical and contractual risk scoring.
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
          <span className="font-semibold text-slate-700 block">3. Executive Decision & Award</span>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Generate tamper-evident provenance log and export formal vendor award justification.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-slate-100">
        <p className="text-xs text-slate-500 italic">
          Complete proposal evaluation before making a procurement decision.
        </p>

        <button
          disabled
          className="inline-flex items-center space-x-1.5 rounded-lg bg-slate-100 text-slate-400 border border-slate-200 px-4 py-2 text-xs font-semibold cursor-not-allowed opacity-75"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Finalize Decision (Awaiting Analysis)</span>
        </button>
      </div>
    </div>
  );
};
