import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Info, ShieldCheck } from 'lucide-react';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';
import { Requirement, Vendor, Proposal, MultiVendorComparisonMatrix } from '../types';

interface RequirementDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: Requirement | null;
  vendors: Vendor[];
  proposals: Proposal[];
  matrix?: MultiVendorComparisonMatrix | null;
  selectedVendorId?: string | null;
  projectId?: string;
}

export const RequirementDetailModal: React.FC<RequirementDetailModalProps> = ({
  isOpen,
  onClose,
  requirement,
  vendors,
  proposals,
  matrix,
  selectedVendorId,
  projectId,
}) => {
  if (!requirement) return null;

  const displayedVendors = selectedVendorId
    ? vendors.filter((v) => v.id === selectedVendorId)
    : vendors;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={requirement.name}
      subtitle="Evaluation Criteria Detail & Multi-Vendor Evidence Explorer"
      maxWidth="xl"
    >
      <div className="space-y-6 max-h-[72vh] overflow-y-auto pr-1">
        {/* Requirement Metadata */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500">Category:</span>
              <span className="text-xs font-bold text-slate-800">
                {requirement.category || 'General Specification'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500">Importance:</span>
              <StatusBadge label={requirement.importance} />
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 block mb-1">
              Specification Description & Acceptance Threshold:
            </span>
            <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
              {requirement.description || (
                <span className="text-slate-400 italic">
                  No specific description provided for this requirement.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Multi-Vendor Responses & Evidence Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Vendor Proposal Responses & Grounded Evidence Citations
            </h4>
            <span className="text-[11px] font-medium text-slate-400 font-mono">
              {displayedVendors.length} Participating Vendors
            </span>
          </div>

          {displayedVendors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              No participating vendors registered for this procurement.
            </div>
          ) : (
            <div className="space-y-4">
              {displayedVendors.map((vendor) => {
                const vendorProposal = proposals.find((p) => p.vendorId === vendor.id);
                const vendorEval = matrix?.vendors?.find((v) => v.vendor_id === vendor.id);
                const match = vendorEval?.requirement_matches?.find(
                  (m) => m.requirement_id === requirement.id
                );

                return (
                  <div
                    key={vendor.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                  >
                    {/* Vendor Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-7 w-7 rounded-md bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60 font-semibold text-xs">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-900 block">
                            {vendor.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {vendorProposal ? vendorProposal.fileName : 'No proposal uploaded'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {match ? (
                          <StatusBadge label={match.status} />
                        ) : (
                          <StatusBadge label="not_evaluated" />
                        )}
                      </div>
                    </div>

                    {/* Match Result & Value Comparison */}
                    {match ? (
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                          <div className="bg-white p-2.5 rounded border border-slate-200">
                            <span className="text-slate-400 block font-semibold text-[10px] uppercase">
                              Extracted Value from Proposal:
                            </span>
                            <span className={`text-xs font-bold mt-0.5 block ${
                              match.status === 'meets' ? 'text-emerald-700' :
                              match.status === 'partially_meets' ? 'text-amber-700' :
                              match.status === 'does_not_meet' ? 'text-rose-700' :
                              'text-slate-500'
                            }`}>
                              {match.extracted_value || 'None extracted'}
                            </span>
                          </div>

                          <div className="bg-white p-2.5 rounded border border-slate-200">
                            <span className="text-slate-400 block font-semibold text-[10px] uppercase">
                              Evaluation Score:
                            </span>
                            <span className="text-xs font-bold text-slate-800 mt-0.5 block font-mono">
                              {(match.score * 100).toFixed(0)}% (Weight: {requirement.importance})
                            </span>
                          </div>
                        </div>

                        {/* Reason */}
                        <div>
                          <span className="text-slate-500 font-semibold block text-[11px] mb-0.5">
                            Deterministic Evaluation Reason:
                          </span>
                          <p className="text-slate-700 text-xs leading-relaxed bg-white p-2.5 rounded border border-slate-200">
                            {match.reason}
                          </p>
                        </div>

                        {/* Evidence Citation */}
                        {match.evidence_reference && (
                          <div className="pt-2 border-t border-slate-200/60 space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-semibold">
                                Physical Document Citation:
                              </span>
                              <span className="text-emerald-800 font-mono font-bold">
                                Page {match.evidence_reference.page_number || '—'}
                              </span>
                            </div>

                            {match.evidence_reference.quoted_text && (
                              <div className="rounded border border-emerald-200 bg-emerald-50/50 p-2.5 text-slate-800 text-[11px] font-mono leading-relaxed">
                                "{match.evidence_reference.quoted_text}"
                              </div>
                            )}

                            {match.evidence_reference.bounding_box && (
                              <div className="text-[10px] font-mono text-slate-400">
                                Vector Coordinates: [{match.evidence_reference.bounding_box.x1}, {match.evidence_reference.bounding_box.y1}, {match.evidence_reference.bounding_box.x2}, {match.evidence_reference.bounding_box.y2}]
                              </div>
                            )}
                          </div>
                        )}

                        {/* Navigation link to Human Review */}
                        {projectId && vendorProposal && (
                          <div className="pt-2 border-t border-slate-200 flex justify-end">
                            <Link
                              to={`/procurement/${projectId}/proposals/${vendorProposal.id}/review`}
                              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-300 transition-colors"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                              <span>Open in Human Review Workspace →</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500 italic">
                        Evaluation has not been executed for this vendor proposal yet.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer info notice */}
        <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-start space-x-2">
          <Info className="h-4 w-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <p>
            <strong>Evidence Provenance:</strong> Every match is calculated deterministically against extracted proposal text blocks and cites physical bounding box coordinates.
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
