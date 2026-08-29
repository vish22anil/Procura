import React from 'react';
import { FolderGit2, FileText, ArrowUpRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const RecentProjectsPlaceholder: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Card Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Recent Procurement Projects
          </h3>
          <p className="text-xs text-slate-500">
            Multi-vendor proposal evaluations and decision tracking
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
            Phase 1 Foundation Active
          </span>
        </div>
      </div>

      {/* Empty State Body */}
      <div className="px-6 py-12 text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3 border border-slate-200">
          <FolderGit2 className="h-6 w-6" />
        </div>
        <h4 className="text-sm font-semibold text-slate-800">
          No Procurement Projects Created Yet
        </h4>
        <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          The foundation layer is initialized. Once the procurement domain schema is connected in Phase 2, RFQs and vendor proposals will appear here for comparison.
        </p>

        {/* Feature Roadmap Chips */}
        <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
          <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            <FileText className="h-3 w-3 mr-1 text-slate-400" />
            RFQ Ingestion & Parsing
          </span>
          <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            <ShieldCheck className="h-3 w-3 mr-1 text-slate-400" />
            SLA & Risk Contract Matrix
          </span>
          <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            <ArrowUpRight className="h-3 w-3 mr-1 text-slate-400" />
            Weighted Vendor Scoring
          </span>
        </div>
      </div>
    </div>
  );
};
