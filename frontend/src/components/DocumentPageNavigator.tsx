import React from 'react';
import { FileText } from 'lucide-react';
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
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-xs">
      <div className="flex min-w-0 items-center space-x-2">
        <FileText className="h-4 w-4 flex-shrink-0 text-procura-700" />
        <span className="truncate font-bold text-slate-900">{proposal.fileName}</span>
        <span className="whitespace-nowrap text-slate-500">{formatBytes(proposal.fileSize)}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {pagesList.map((pageNum) => {
          const isActive = pageNum === currentPage;
          const count = findings.filter((f) =>
            f.evidenceReferences?.some((e) => e.pageNumber === pageNum)
          ).length;

          return (
            <button
              key={pageNum}
              onClick={() => onPageSelect(pageNum)}
              aria-current={isActive ? 'page' : undefined}
              className={`rounded-lg border px-3 py-1.5 transition-colors cursor-pointer ${
                isActive
                  ? 'border-procura-300 bg-procura-200 font-bold text-procura-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Page {pageNum}
              {count > 0 && <span className="ml-1.5 font-normal">({count} {count === 1 ? 'value' : 'values'})</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
