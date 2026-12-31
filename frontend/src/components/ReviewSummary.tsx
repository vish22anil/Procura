import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { ReviewSummaryData } from '../types';

interface ReviewSummaryProps {
  summary?: ReviewSummaryData;
}

export const ReviewSummary: React.FC<ReviewSummaryProps> = ({ summary }) => {
  const formatValue = (val: number | null | undefined) => {
    return val !== null && val !== undefined ? val : '—';
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-procura-800" />
          <span>Review progress</span>
        </div>

        <span className="text-[10px] uppercase font-bold text-procura-800 bg-procura-50 px-2 py-0.5 rounded border border-procura-200 font-mono">
          You decide
        </span>
      </div>

      {/* Metrics Row */}
      <div className="flex flex-wrap gap-1.5 text-center text-xs">
        <div className="min-w-[3.75rem] flex-1 rounded-lg bg-slate-50 px-1 py-2 border border-slate-200">
          <span className="text-[10px] text-slate-400 block font-medium">Total</span>
          <span className="font-bold text-slate-800 font-mono text-xs">
            {formatValue(summary?.totalFindings)}
          </span>
        </div>

        <div className="min-w-[3.75rem] flex-1 rounded-lg bg-amber-50/70 px-1 py-2 border border-amber-200/80">
          <span className="text-[10px] text-amber-700 block font-medium">Pending</span>
          <span className="font-bold text-amber-900 font-mono text-xs">
            {formatValue(summary?.pendingCount)}
          </span>
        </div>

        <div className="min-w-[3.75rem] flex-1 rounded-lg bg-procura-50/70 px-1 py-2 border border-procura-200/80">
          <span className="text-[10px] text-procura-700 block font-medium">Accepted</span>
          <span className="font-bold text-procura-900 font-mono text-xs">
            {formatValue(summary?.acceptedCount)}
          </span>
        </div>

        <div className="min-w-[3.75rem] flex-1 rounded-lg bg-red-50/70 px-1 py-2 border border-red-200/80">
          <span className="text-[10px] text-red-700 block font-medium">Rejected</span>
          <span className="font-bold text-red-900 font-mono text-xs">
            {formatValue(summary?.rejectedCount)}
          </span>
        </div>

        <div className="min-w-[3.75rem] flex-1 rounded-lg bg-cyan-50/70 px-1 py-2 border border-cyan-200/80">
          <span className="text-[10px] text-cyan-700 block font-medium">Clarify</span>
          <span className="font-bold text-cyan-900 font-mono text-xs">
            {formatValue(summary?.clarificationsCount)}
          </span>
        </div>
      </div>
    </div>
  );
};
