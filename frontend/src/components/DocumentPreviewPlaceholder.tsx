import React from 'react';
import {
  FileText,
  ZoomIn,
  ZoomOut,
  Search,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  FileCode,
} from 'lucide-react';
import { Proposal } from '../types';
import { formatBytes } from './FileDropzone';

interface DocumentPreviewPlaceholderProps {
  proposal: Proposal;
}

export const DocumentPreviewPlaceholder: React.FC<DocumentPreviewPlaceholderProps> = ({
  proposal,
}) => {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden h-[540px]">
      {/* Document Viewer Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 select-none">
        {/* File Info */}
        <div className="flex items-center space-x-2 truncate max-w-xs sm:max-w-sm">
          <FileText className="h-4 w-4 text-emerald-800 flex-shrink-0" />
          <span className="font-semibold text-slate-800 truncate">{proposal.fileName}</span>
          <span className="text-[11px] text-slate-400 font-mono">
            ({formatBytes(proposal.fileSize)})
          </span>
        </div>

        {/* Viewer Tool Controls (Disabled Shell) */}
        <div className="flex items-center space-x-3">
          {/* Page Counter Shell */}
          <div className="hidden sm:flex items-center space-x-1 text-slate-400">
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1">Page 1 of --</span>
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Zoom & Search Controls Shell */}
          <div className="flex items-center space-x-1 text-slate-400">
            <button
              disabled
              title="Search Document (In Development)"
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
            <button
              disabled
              title="Zoom In (In Development)"
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              disabled
              title="Zoom Out (In Development)"
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              disabled
              title="Fullscreen (In Development)"
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Document Canvas Placeholder Area */}
      <div className="flex-1 bg-slate-100/70 p-8 flex items-center justify-center">
        <div className="w-full max-w-lg rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto h-14 w-14 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mb-4 border border-slate-200">
            <FileCode className="h-7 w-7 text-slate-500" />
          </div>

          <h4 className="text-sm font-bold text-slate-800">Proposal Document Canvas</h4>
          <p className="mt-1.5 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Document preview and page navigation will appear here when document processing and OCR rendering are ready.
          </p>

          <div className="mt-6 rounded-lg bg-slate-50 border border-slate-200 p-3 text-left text-[11px] text-slate-500 space-y-1">
            <div className="font-semibold text-slate-700">Planned Preview Capabilities:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>High-fidelity PDF vector rendering</li>
              <li>Bounding-box evidence citation highlighting</li>
              <li>Extracted pricing table overlay</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
