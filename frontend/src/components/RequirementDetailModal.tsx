import React from 'react';
import {
  Building2,
  Info,
} from 'lucide-react';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';
import { Requirement, Vendor, Proposal } from '../types';

interface RequirementDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: Requirement | null;
  vendors: Vendor[];
  proposals: Proposal[];
}

export const RequirementDetailModal: React.FC<RequirementDetailModalProps> = ({
  isOpen,
  onClose,
  requirement,
  vendors,
  proposals,
}) => {
  if (!requirement) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={requirement.name}
      subtitle={`Evaluation Criteria Detail & Multi-Vendor Evidence Explorer`}
      maxWidth="xl"
    >
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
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
              Audit Description & Benchmark Thresholds:
            </span>
            <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
              {requirement.description || (
                <span className="text-slate-400 italic">
                  No specific detailed description provided for this requirement.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Multi-Vendor Responses & Evidence Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Vendor Proposal Responses & Evidence Citations
            </h4>
            <span className="text-[11px] font-medium text-slate-400 font-mono">
              {vendors.length} Participating Vendors
            </span>
          </div>

          {vendors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              No participating vendors registered for this procurement.
            </div>
          ) : (
            <div className="space-y-3">
              {vendors.map((vendor) => {
                const vendorProposal = proposals.find((p) => p.vendorId === vendor.id);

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
                        <span className="text-xs font-bold text-slate-900">
                          {vendor.name}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <StatusBadge label="not_evaluated" />
                      </div>
                    </div>

                    {/* Evidence-Ready Findings Block */}
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-slate-400 block font-medium">Source Document:</span>
                          <span className="text-slate-700 font-mono mt-0.5 block truncate">
                            {vendorProposal ? vendorProposal.fileName : 'No proposal uploaded yet'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Page & Offset:</span>
                          <span className="text-slate-700 font-mono mt-0.5 block">
                            {vendorProposal ? 'Page — (Pending OCR)' : '—'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60">
                        <span className="text-slate-400 block text-[11px] font-medium mb-1">
                          Extracted Evidence Excerpt:
                        </span>
                        <div className="rounded border border-dashed border-slate-300 bg-white p-2.5 text-slate-500 text-[11px] italic leading-relaxed">
                          "Evidence will appear after proposal analysis. Connect the Procura intelligence service to audit vendor compliance against this requirement."
                        </div>
                      </div>
                    </div>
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
            <strong>Grounding Strategy:</strong> Every future finding will link directly to verified page numbers and bounding box coordinates within the vendor's original PDF submission.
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
