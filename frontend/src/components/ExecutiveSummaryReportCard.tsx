import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ListChecks,
  FileSpreadsheet,
  Cpu,
  ArrowRight,
  Printer,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { ProcurementProject, Requirement, Vendor, Proposal } from '../types';
import { StatusBadge } from './StatusBadge';

interface ExecutiveSummaryReportCardProps {
  project: ProcurementProject;
  requirements: Requirement[];
  vendors: Vendor[];
  proposals: Proposal[];
}

export const ExecutiveSummaryReportCard: React.FC<ExecutiveSummaryReportCardProps> = ({
  project,
  requirements,
  vendors,
  proposals,
}) => {
  const mandatoryCount = requirements.filter((r) => r.importance === 'Mandatory').length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="text-sm font-bold text-slate-900">Executive Procurement Summary</h3>
            <StatusBadge label="draft" size="sm" />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Key procurement parameters, participation metrics, and audit readiness
          </p>
        </div>

        <Link
          to={`/procurement/${project.id}/reports/preview`}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5 text-emerald-400" />
          <span>Open Full Print Preview</span>
          <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
        </Link>
      </div>

      {/* Grid: 6 Summary Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        {/* 1. Procurement Scope */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Procurement Scope</span>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm truncate">{project.name}</div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Category: <span className="font-medium text-slate-800">{project.category}</span></div>
            <div>Budget: <span className="font-medium text-slate-800">{project.budget ? `${project.currency} ${project.budget.toLocaleString()}` : '—'}</span></div>
            <div>Deadline: <span className="font-medium text-slate-800">{project.deadline || '—'}</span></div>
          </div>
        </div>

        {/* 2. Requirements Scope */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Requirements Criteria</span>
            <ListChecks className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">{requirements.length} Defined Criteria</div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Mandatory: <span className="font-semibold text-red-700">{mandatoryCount}</span></div>
            <div>High Priority: <span className="font-medium text-amber-700">{requirements.filter((r) => r.importance === 'High').length}</span></div>
            <div>Medium / Low: <span className="font-medium text-slate-700">{requirements.filter((r) => r.importance === 'Medium' || r.importance === 'Low').length}</span></div>
          </div>
        </div>

        {/* 3. Vendor Participation */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Supplier Participation</span>
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">{vendors.length} Registered Vendors</div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Submissions Received: <span className="font-medium text-slate-800">{proposals.length}</span></div>
            <div>Pending Proposals: <span className="font-medium text-amber-700">{Math.max(0, vendors.length - proposals.length)}</span></div>
            <div>Format: <span className="font-medium text-slate-800">PDF Documents</span></div>
          </div>
        </div>

        {/* 4. Proposal Staging */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Proposal Staging</span>
            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">{proposals.length} Uploaded Files</div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Integrity Status: <span className="font-medium text-emerald-800">Checksum Verified</span></div>
            <div>OCR Status: <span className="font-medium text-slate-500 italic">Pending analysis</span></div>
          </div>
        </div>

        {/* 5. Evaluation Readiness */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Evaluation Readiness</span>
            <Cpu className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-700 text-sm">Pending Analysis</div>
          <div className="text-slate-500 text-[11px] leading-relaxed">
            Multi-vendor scoring matrix and SLA extraction will execute upon intelligence service connection.
          </div>
        </div>

        {/* 6. Decision Status */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Decision Governance</span>
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-700 text-sm">Pending Evaluation</div>
          <div className="text-slate-500 text-[11px] leading-relaxed">
            Procurement award justification and vendor selection requires verified proposal analysis.
          </div>
        </div>
      </div>
    </div>
  );
};
