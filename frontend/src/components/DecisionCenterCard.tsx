import React from 'react';
import { Link } from 'react-router-dom';
import { Gavel, Clock, ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import { MultiVendorComparisonMatrix } from '../types';

interface DecisionCenterCardProps {
  matrix?: MultiVendorComparisonMatrix | null;
  projectId: string;
}

export const DecisionCenterCard: React.FC<DecisionCenterCardProps> = ({ matrix, projectId }) => {
  const evaluatedVendors = matrix?.vendors || [];
  const eligibleVendors = evaluatedVendors.filter((v) => v.ranking_eligible);
  const isEvaluated = evaluatedVendors.length > 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-900 text-white flex items-center justify-center shadow-xs">
            <Gavel className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Procurement Decision Center & Ranking</h3>
            <p className="text-xs text-slate-500">
              Audit-ready evaluation summary, deterministic vendor rankings, and award governance
            </p>
          </div>
        </div>

        <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-md border ${
          isEvaluated
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}>
          {isEvaluated ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5 mr-1.5 text-emerald-700" />
              Evaluation Active ({eligibleVendors.length} Eligible)
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
              Status: Pending Evaluation
            </>
          )}
        </span>
      </div>

      {isEvaluated ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {evaluatedVendors.map((vendor) => {
              const isFirst = vendor.rank === 1;
              const isEligible = vendor.ranking_eligible;

              return (
                <div
                  key={vendor.vendor_id}
                  className={`rounded-xl p-4 border transition-all ${
                    isFirst
                      ? 'border-emerald-500 bg-emerald-50/30 shadow-xs'
                      : isEligible
                      ? 'border-slate-200 bg-white'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`h-6 w-6 rounded-md flex items-center justify-center font-mono font-bold text-xs ${
                        isFirst
                          ? 'bg-emerald-900 text-white'
                          : isEligible
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {vendor.rank ? `#${vendor.rank}` : '—'}
                      </span>
                      <span className="font-bold text-slate-900 text-xs truncate max-w-[140px]">
                        {vendor.vendor_name}
                      </span>
                    </div>

                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      isEligible
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : 'bg-rose-100 text-rose-900 border-rose-300'
                    }`}>
                      {vendor.decision_recommendation || (isEligible ? 'Eligible' : 'Disqualified')}
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between">
                    <div className="text-xl font-black text-slate-900 font-mono">
                      {vendor.overall_score.toFixed(1)}
                      <span className="text-xs text-slate-400 font-normal ml-1">/ 100</span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      Coverage: <span className="font-semibold text-slate-800">{vendor.coverage_percentage.toFixed(0)}%</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Commercial:</span>
                      <span className="font-mono font-semibold">{vendor.commercial_score.toFixed(0)} / 100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Technical:</span>
                      <span className="font-mono font-semibold">{vendor.technical_score.toFixed(0)} / 100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Risk Score:</span>
                      <span className="font-mono font-semibold">{vendor.risk_score.toFixed(0)} / 100</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
          Ranking unavailable — run the evaluation engine on ingested vendor proposals to compute multi-criteria scores.
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-slate-100">
        <p className="text-xs text-slate-500">
          All vendor rankings cite grounded evidence extracts and reflect deterministic multi-criteria scoring.
        </p>

        <Link
          to={`/procurement/${projectId}/reports`}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors"
        >
          <FileText className="h-4 w-4 text-emerald-400" />
          <span>Generate Executive Report</span>
          <ArrowRight className="h-3.5 w-3.5 ml-1" />
        </Link>
      </div>
    </div>
  );
};
