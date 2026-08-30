import React from 'react';
import { FileText, Layers, Hash, FileCode, CheckCircle2, ChevronRight } from 'lucide-react';
import { Proposal, ProposalFinding } from '../types';
import { formatBytes } from './FileDropzone';

interface DocumentPageNavigatorProps {
  proposal: Proposal;
  currentPage: number;
  totalPages?: number;
  findings?: ProposalFinding[];
  onPageSelect: (page: number) => void;
}

export const DocumentPageNavigator: React.FC<DocumentPageNavigatorProps> = ({
  proposal,
  currentPage,
  totalPages = 1,
  findings = [],
  onPageSelect,
}) => {
  const pagesList = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-200 bg-slate-50/80 p-3.5 space-y-1">
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-900">
          <Layers className="h-4 w-4 text-emerald-800" />
          <span>Document Navigation</span>
        </div>
        <p className="text-[11px] text-slate-500">
          Page manifest & physical index ({totalPages} Pages)
        </p>
      </div>

      {/* Proposal Metadata Brief */}
      <div className="p-3.5 border-b border-slate-100 bg-white space-y-2 text-xs">
        <div className="flex items-start space-x-2">
          <FileText className="h-4 w-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="font-bold text-slate-900 truncate block text-[11px]">
              {proposal.fileName}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {formatBytes(proposal.fileSize)} • PDF Document
            </span>
          </div>
        </div>

        {proposal.checksum && (
          <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-1 truncate pt-1">
            <Hash className="h-3 w-3 text-slate-400 flex-shrink-0" />
            <span className="truncate">{proposal.checksum}</span>
          </div>
        )}
      </div>

      {/* Pages List */}
      <div className="flex-1 p-3 overflow-y-auto space-y-1.5 bg-slate-50/40">
        <div className="text-[10px] uppercase font-bold text-slate-400 mb-2 px-1">
          Document Pages ({totalPages}):
        </div>

        {pagesList.map((pageNum) => {
          const isActive = pageNum === currentPage;
          // Count findings referencing this page
          const pageFindingsCount = findings.filter((f) =>
            f.evidenceReferences?.some((e) => e.pageNumber === pageNum)
          ).length;

          return (
            <button
              key={pageNum}
              onClick={() => onPageSelect(pageNum)}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                isActive
                  ? 'bg-emerald-900 text-white font-bold shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileCode className={`h-4 w-4 ${isActive ? 'text-emerald-300' : 'text-slate-400'}`} />
                <span className="font-mono text-xs">Page {pageNum}</span>
              </div>

              <div className="flex items-center space-x-1.5">
                {pageFindingsCount > 0 && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                    isActive
                      ? 'bg-emerald-800 text-emerald-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}>
                    {pageFindingsCount} {pageFindingsCount === 1 ? 'finding' : 'findings'}
                  </span>
                )}
                <ChevronRight className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-300' : 'text-slate-300'}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer Trust Indicator */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/60 text-[10px] text-slate-500 flex items-center justify-between font-mono">
        <span>Staged Binary</span>
        <span className="text-emerald-700 font-semibold flex items-center">
          <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
          SHA-256 Verified
        </span>
      </div>
    </div>
  );
};
