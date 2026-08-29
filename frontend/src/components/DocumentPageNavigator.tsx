import React from 'react';
import { FileText, Layers, Hash, FileCode, CheckCircle2 } from 'lucide-react';
import { Proposal } from '../types';
import { formatBytes } from './FileDropzone';

interface DocumentPageNavigatorProps {
  proposal: Proposal;
  currentPage?: number;
  onPageSelect?: (page: number) => void;
}

export const DocumentPageNavigator: React.FC<DocumentPageNavigatorProps> = ({
  proposal,
}) => {
  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-200 bg-slate-50/80 p-3.5 space-y-1">
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-900">
          <Layers className="h-4 w-4 text-emerald-800" />
          <span>Document Navigation</span>
        </div>
        <p className="text-[11px] text-slate-500">
          Page index & extraction manifests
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

      {/* Pages List / Placeholder */}
      <div className="flex-1 p-4 flex flex-col items-center justify-center text-center bg-slate-50/40">
        <div className="rounded-full bg-slate-100 p-3 text-slate-400 mb-2.5 border border-slate-200">
          <FileCode className="h-5 w-5 text-slate-500" />
        </div>
        <h5 className="text-xs font-bold text-slate-800">No Pages Rendered</h5>
        <p className="mt-1 text-[11px] text-slate-500 max-w-[200px] leading-relaxed">
          Document pages will appear after document processing and OCR ingestion.
        </p>

        <div className="mt-4 w-full rounded-lg bg-white border border-slate-200 p-2.5 text-left text-[10px] text-slate-500 space-y-1">
          <span className="font-semibold text-slate-700 block">Planned Page Index:</span>
          <div className="flex items-center justify-between text-slate-400 font-mono">
            <span>Page 1</span>
            <span>—</span>
          </div>
          <div className="flex items-center justify-between text-slate-400 font-mono">
            <span>Page 2</span>
            <span>—</span>
          </div>
          <div className="flex items-center justify-between text-slate-400 font-mono">
            <span>Page 3</span>
            <span>—</span>
          </div>
        </div>
      </div>

      {/* Footer Trust Indicator */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/60 text-[10px] text-slate-500 flex items-center justify-between font-mono">
        <span>Staged Binary</span>
        <span className="text-emerald-700 font-semibold flex items-center">
          <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
          Verified
        </span>
      </div>
    </div>
  );
};
