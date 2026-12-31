import React, { useState } from 'react';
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
  Gavel,
  CheckCircle2,
  UserCheck,
  RotateCw,
} from 'lucide-react';
import { ProcurementProject, Requirement, Vendor, Proposal, ExecutiveReportSummary } from '../types';
import { StatusBadge } from './StatusBadge';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';
import { formatBudget } from '../services/rfqService';

interface ExecutiveSummaryReportCardProps {
  project: ProcurementProject;
  requirements: Requirement[];
  vendors: Vendor[];
  proposals: Proposal[];
  reportSummary?: ExecutiveReportSummary | null;
  onFinalizeDecision?: (selectedVendorId: string, comment: string) => Promise<void>;
  isFinalizing?: boolean;
}

export const ExecutiveSummaryReportCard: React.FC<ExecutiveSummaryReportCardProps> = ({
  project,
  requirements,
  vendors,
  proposals,
  reportSummary,
  onFinalizeDecision,
  isFinalizing = false,
}) => {
  const weights = useScoringWeights();
  const [selectedVendorId, setSelectedVendorId] = useState<string>('');
  const [decisionComment, setDecisionComment] = useState<string>('');
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState<boolean>(false);

  const mandatoryCount = requirements.filter((r) => r.importance.toLowerCase() === 'mandatory').length;
  const decision = reportSummary?.decision;
  const processedProposals = reportSummary?.processed_proposals_count ?? proposals.length;
  const reviewSummary = reportSummary?.review_summary;

  const handleDecisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendorId || !decisionComment.trim() || !onFinalizeDecision) return;
    await onFinalizeDecision(selectedVendorId, decisionComment.trim());
    setIsDecisionModalOpen(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="text-sm font-bold text-slate-900">Executive Decision Brief</h3>
            <StatusBadge label={decision ? 'completed' : project.status.toLowerCase()} size="sm" />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            The project, scores and decision in one place
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {!decision && onFinalizeDecision && vendors.length > 0 && (
            <button
              onClick={() => setIsDecisionModalOpen(true)}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Gavel className="h-3.5 w-3.5 text-procura-700" />
              <span>Finalize Award Decision</span>
            </button>
          )}

          <Link
            to={`/procurement/${project.id}/reports/preview`}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span>Print Preview</span>
            <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
          </Link>
        </div>
      </div>

      {/* Decision Finalized Governance Banner */}
      {decision && (
        <div className="rounded-xl border border-procura-300 bg-procura-50/70 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 font-bold text-procura-950 text-sm">
              <CheckCircle2 className="h-4 w-4 text-procura-700" />
              <span>Contract Awarded to: {decision.selected_vendor_name}</span>
            </div>
            <span className="text-[10px] font-mono font-semibold text-procura-800 bg-procura-100 px-2 py-0.5 rounded border border-procura-300">
              Decision made
            </span>
          </div>

          <p className="text-slate-700 text-xs italic bg-white p-3 rounded-lg border border-procura-200">
            "{decision.comment}"
          </p>

          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
            <div className="flex items-center space-x-1">
              <UserCheck className="h-3.5 w-3.5 text-procura-700" />
              <span>Sign-off: {decision.reviewer}</span>
            </div>
            <span>Timestamp: {new Date(decision.finalized_at).toLocaleString()}</span>
          </div>
        </div>
      )}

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
            <div>Budget: <span className="font-medium text-slate-800">{project.budget ? formatBudget(project.budget, project.currency) : '—'}</span></div>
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
            <div>Important / High: <span className="font-medium text-amber-700">{requirements.filter((r) => r.importance.toLowerCase() === 'high' || r.importance.toLowerCase() === 'important').length}</span></div>
            <div>Status: <span className="font-medium text-procura-800">Criteria Baseline Locked</span></div>
          </div>
        </div>

        {/* 3. Vendor Participation */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Supplier Participation</span>
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">{vendors.length} Registered Suppliers</div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Proposals Uploaded: <span className="font-medium text-slate-800">{proposals.length}</span></div>
            <div>Processed / Extracted: <span className="font-medium text-procura-800">{processedProposals}</span></div>
            <div>Format: <span className="font-medium text-slate-800">PDF</span></div>
          </div>
        </div>

        {/* 4. Human Review Metrics */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Officer review</span>
            <ShieldCheck className="h-3.5 w-3.5 text-procura-700" />
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {reviewSummary ? `${reviewSummary.accepted_count} Verified Findings` : 'Pending Review'}
          </div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Pending: <span className="font-medium text-amber-700">{reviewSummary?.pending_count ?? 0}</span></div>
            <div>Clarifications: <span className="font-medium text-blue-700">{reviewSummary?.clarification_count ?? 0}</span></div>
            <div>Rejected: <span className="font-medium text-red-700">{reviewSummary?.rejected_count ?? 0}</span></div>
          </div>
        </div>

        {/* 5. Scoring */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Scoring</span>
            <Cpu className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {reportSummary?.evaluation_status === 'completed' ? 'Completed' : 'Pending Evaluation'}
          </div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Evaluated Vendors: <span className="font-medium text-slate-800">{reportSummary?.vendors?.length ?? 0}</span></div>
            <div>Weights: <span className="font-mono">Tech {percent(weights?.technical_weight)} / Comm {percent(weights?.commercial_weight)} / Risk {percent(weights?.risk_weight)}</span></div>
            <div>Rules: <span className="font-medium text-slate-800">Same for every supplier</span></div>
          </div>
        </div>

        {/* 6. Audit Provenance */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase">
            <span>Audit Trail</span>
            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {reportSummary?.audit_events_count ?? 0} Logged Events
          </div>
          <div className="text-slate-600 text-[11px] space-y-1">
            <div>Changes: <span className="font-medium text-procura-800">Can be detected</span></div>
            <div>Actions: <span className="font-medium text-slate-800">Saved with name</span></div>
            <div>Export: <span className="font-mono">CSV / JSON Ready</span></div>
          </div>
        </div>
      </div>

      {/* Decision Finalization Modal */}
      {isDecisionModalOpen && (
        <div className="fixed inset-0 bg-slate-500/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-procura-200 text-procura-900 flex items-center justify-center">
                <Gavel className="h-4 w-4 text-procura-700" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Finalize Procurement Award</h4>
                <p className="text-xs text-slate-500">Record formal contract award decision</p>
              </div>
            </div>

            <form onSubmit={handleDecisionSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Winning Vendor:
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-procura-600 focus:outline-hidden"
                >
                  <option value="">-- Choose Vendor --</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for choosing this supplier:
                </label>
                <textarea
                  rows={3}
                  value={decisionComment}
                  onChange={(e) => setDecisionComment(e.target.value)}
                  required
                  placeholder="State the commercial and technical rationale based on the verified evaluation results..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-700 focus:border-procura-600 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDecisionModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isFinalizing || !selectedVendorId || !decisionComment.trim()}
                  className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 text-xs font-bold shadow-xs cursor-pointer disabled:opacity-40"
                >
                  {isFinalizing && <RotateCw className="h-3.5 w-3.5 animate-spin text-procura-700" />}
                  <span>Confirm Award Decision</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
