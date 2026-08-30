import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Info,
  RotateCw,
  UserCheck,
} from 'lucide-react';
import { ProposalFinding, EvidenceReference } from '../types';
import { StatusBadge } from './StatusBadge';
import { EvidenceCard } from './EvidenceCard';
import { ReviewSummary } from './ReviewSummary';

interface FindingInspectorProps {
  findings: ProposalFinding[];
  activeFinding?: ProposalFinding | null;
  activeEvidence?: EvidenceReference | null;
  onSelectFinding: (finding: ProposalFinding) => void;
  onAccept: (findingId: string, comment?: string) => Promise<void>;
  onReject: (findingId: string, comment?: string) => Promise<void>;
  onRequestClarification: () => void;
  isSubmittingAction?: boolean;
}

export const FindingInspector: React.FC<FindingInspectorProps> = ({
  findings,
  activeFinding,
  activeEvidence,
  onSelectFinding,
  onAccept,
  onReject,
  onRequestClarification,
  isSubmittingAction = false,
}) => {
  const [reviewerComment, setReviewerComment] = useState<string>('');

  // Calculate live summary metrics directly from findings array
  const totalFindings = findings.length;
  const pendingCount = findings.filter((f) => f.status === 'pending').length;
  const acceptedCount = findings.filter((f) => f.status === 'accepted').length;
  const rejectedCount = findings.filter((f) => f.status === 'rejected').length;
  const clarificationsCount = findings.filter((f) => f.status === 'clarification_requested').length;

  const handleAcceptClick = async () => {
    if (!activeFinding) return;
    await onAccept(activeFinding.id, reviewerComment.trim() || undefined);
    setReviewerComment('');
  };

  const handleRejectClick = async () => {
    if (!activeFinding) return;
    await onReject(activeFinding.id, reviewerComment.trim() || undefined);
    setReviewerComment('');
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden space-y-4 p-4 overflow-y-auto">
      {/* 1. Review Summary Metrics */}
      <ReviewSummary
        summary={{
          totalFindings: totalFindings > 0 ? totalFindings : null,
          pendingCount: totalFindings > 0 ? pendingCount : null,
          acceptedCount: totalFindings > 0 ? acceptedCount : null,
          rejectedCount: totalFindings > 0 ? rejectedCount : null,
          clarificationsCount: totalFindings > 0 ? clarificationsCount : null,
        }}
      />

      {/* 2. Findings Selection List (if multiple findings) */}
      {findings.length > 0 && (
        <div className="space-y-2 border-b border-slate-100 pb-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-700">
            <span>Extracted Findings ({findings.length})</span>
            <span className="font-mono text-slate-400">{pendingCount} Pending</span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {findings.map((f) => {
              const isSelected = activeFinding?.id === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => onSelectFinding(f)}
                  className={`w-full text-left p-2 rounded-lg border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 truncate text-[11px]">
                      {f.title}
                    </span>
                    <StatusBadge label={f.status} size="sm" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span className="truncate">{f.type}</span>
                    {f.evidenceReferences?.[0]?.pageNumber && (
                      <span className="font-mono text-emerald-800">
                        Page {f.evidenceReferences[0].pageNumber}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Active Finding Inspector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Active Finding Details
          </h4>
          <span className="text-[10px] font-mono text-slate-400">
            {activeFinding ? `ID: ${activeFinding.id.substring(0, 8)}...` : 'No selection'}
          </span>
        </div>

        {!activeFinding ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-2">
            <Clock className="mx-auto h-6 w-6 text-slate-400 mb-1" />
            <h5 className="text-xs font-bold text-slate-800">No Finding Selected</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto">
              Select an extracted finding from above to inspect source text, citation bounding boxes, and execute review decisions.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs">{activeFinding.title}</span>
              <StatusBadge
                label={
                  activeFinding.status === 'accepted' ? 'accepted' :
                  activeFinding.status === 'rejected' ? 'rejected' :
                  activeFinding.status === 'clarification_requested' ? 'clarification_requested' :
                  'pending'
                }
                size="sm"
              />
            </div>

            <p className="text-slate-600 text-[11px] leading-relaxed">
              {activeFinding.description}
            </p>

            {activeFinding.reviewedBy && (
              <div className="rounded bg-emerald-50 border border-emerald-200 p-2 text-[11px] text-emerald-900 space-y-1">
                <div className="flex items-center space-x-1.5 font-bold">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Reviewed by {activeFinding.reviewedBy}</span>
                </div>
                {activeFinding.reviewNotes && (
                  <p className="text-[10px] text-emerald-800 italic">
                    "{activeFinding.reviewNotes}"
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. Evidence Card */}
      <div className="space-y-2">
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Source Evidence Citation
        </h5>
        <EvidenceCard evidence={activeEvidence || (activeFinding?.evidenceReferences[0] ?? null)} />
      </div>

      {/* 5. Human Review Action Controls */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
          <span>Review Decision:</span>
          <span className="text-[10px] font-mono text-slate-400">
            {activeFinding ? (activeFinding.status === 'pending' ? 'Pending Review' : 'Decision Recorded') : 'Disabled'}
          </span>
        </div>

        {/* Optional Reviewer Comment Input */}
        {activeFinding && (
          <div>
            <input
              type="text"
              value={reviewerComment}
              onChange={(e) => setReviewerComment(e.target.value)}
              placeholder="Optional justification note..."
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:border-emerald-600 focus:outline-hidden"
            />
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {/* Accept */}
          <button
            onClick={handleAcceptClick}
            disabled={!activeFinding || isSubmittingAction}
            className={`inline-flex items-center justify-center space-x-1 rounded-lg font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeFinding?.status === 'accepted'
                ? 'bg-emerald-800 text-white'
                : 'bg-emerald-900 hover:bg-emerald-800 text-white'
            }`}
          >
            {isSubmittingAction ? (
              <RotateCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{activeFinding?.status === 'accepted' ? 'Verified' : 'Accept'}</span>
          </button>

          {/* Reject */}
          <button
            onClick={handleRejectClick}
            disabled={!activeFinding || isSubmittingAction}
            className={`inline-flex items-center justify-center space-x-1 rounded-lg border font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeFinding?.status === 'rejected'
                ? 'bg-red-200 border-red-400 text-red-900'
                : 'border-red-200 bg-red-50 hover:bg-red-100 text-red-800'
            }`}
          >
            <XCircle className="h-3.5 w-3.5 text-red-600" />
            <span>{activeFinding?.status === 'rejected' ? 'Rejected' : 'Reject'}</span>
          </button>

          {/* Clarify */}
          <button
            onClick={onRequestClarification}
            disabled={!activeFinding || isSubmittingAction}
            className="inline-flex items-center justify-center space-x-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-2 text-[11px] shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
          <strong>Governance Notice:</strong> AI observations are not final until accepted by a human reviewer. Every decision generates an immutable audit record.
        </p>
      </div>
    </div>
  );
};
