import React from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Info,
} from 'lucide-react';
import { ProposalFinding, EvidenceReference } from '../types';
import { StatusBadge } from './StatusBadge';
import { EvidenceCard } from './EvidenceCard';
import { ReviewSummary } from './ReviewSummary';

interface FindingInspectorProps {
  finding?: ProposalFinding | null;
  activeEvidence?: EvidenceReference | null;
  onAccept?: () => void;
  onReject?: () => void;
  onRequestClarification?: () => void;
}

export const FindingInspector: React.FC<FindingInspectorProps> = ({
  finding,
  activeEvidence,
  onAccept,
  onReject,
  onRequestClarification,
}) => {
  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden space-y-4 p-4 overflow-y-auto">
      {/* 1. Review Summary Metrics */}
      <ReviewSummary
        summary={{
          totalFindings: finding ? 1 : null,
          pendingCount: finding?.status === 'pending' ? 1 : null,
          acceptedCount: finding?.status === 'accepted' ? 1 : null,
          rejectedCount: finding?.status === 'rejected' ? 1 : null,
          clarificationsCount: finding?.status === 'clarification_requested' ? 1 : null,
        }}
      />

      {/* 2. Finding Details / Empty State */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Extraction Finding Inspector
          </h4>
          <span className="text-[10px] font-mono text-slate-400">
            {finding ? `ID: ${finding.id}` : 'No selection'}
          </span>
        </div>

        {!finding ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-2">
            <Clock className="mx-auto h-6 w-6 text-slate-400 mb-1" />
            <h5 className="text-xs font-bold text-slate-800">No Findings Available</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto">
              Automated clause findings and SLA extracts will appear here once the proposal has completed OCR analysis.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">{finding.title}</span>
              <StatusBadge label={finding.status} size="sm" />
            </div>

            <p className="text-slate-600 text-[11px] leading-relaxed">
              {finding.description}
            </p>

            {finding.requirementName && (
              <div className="rounded bg-white p-2.5 border border-slate-200 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-700 block mb-0.5">
                  Linked Requirement:
                </span>
                {finding.requirementName}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Evidence Card */}
      <div className="space-y-2">
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Source Evidence Citation
        </h5>
        <EvidenceCard evidence={activeEvidence || (finding?.evidenceReferences[0] ?? null)} />
      </div>

      {/* 4. Human Review Action Controls */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
          <span>Human Reviewer Actions:</span>
          <span className="text-[10px] font-mono text-slate-400">
            {finding ? 'Active Finding' : 'Disabled (No finding)'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Accept */}
          <button
            onClick={onAccept}
            disabled={!finding}
            className="inline-flex items-center justify-center space-x-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Accept</span>
          </button>

          {/* Reject */}
          <button
            onClick={onReject}
            disabled={!finding}
            className="inline-flex items-center justify-center space-x-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <XCircle className="h-3.5 w-3.5 text-red-600" />
            <span>Reject</span>
          </button>

          {/* Clarify */}
          <button
            onClick={onRequestClarification}
            className="inline-flex items-center justify-center space-x-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer"
            title="Draft inquiry to vendor"
          >
            <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
            <span>Clarify</span>
          </button>
        </div>
      </div>

      {/* Trust Notice */}
      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-[10px] text-slate-500 flex items-start space-x-2">
        <Info className="h-3.5 w-3.5 text-emerald-700 flex-shrink-0 mt-0.5" />
        <p>
          <strong>Governance Notice:</strong> AI-generated observations are never treated as official facts until accepted by a human reviewer.
        </p>
      </div>
    </div>
  );
};
