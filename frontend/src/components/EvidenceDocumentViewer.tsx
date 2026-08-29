import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Search,
  ChevronLeft,
  ChevronRight,
  FileText,
  Scan,
} from 'lucide-react';
import { Proposal, EvidenceReference } from '../types';
import { EvidenceHighlightOverlay } from './EvidenceHighlightOverlay';

interface EvidenceDocumentViewerProps {
  proposal: Proposal;
  activeEvidence?: EvidenceReference | null;
}

export const EvidenceDocumentViewer: React.FC<EvidenceDocumentViewerProps> = ({
  proposal,
  activeEvidence,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 20, 200));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 20, 60));
  const handleResetZoom = () => setZoomLevel(100);

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Viewer Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs text-slate-600 select-none">
        {/* Document Info */}
        <div className="flex items-center space-x-2 truncate max-w-xs sm:max-w-sm">
          <FileText className="h-4 w-4 text-emerald-800 flex-shrink-0" />
          <span className="font-bold text-slate-800 truncate text-xs">{proposal.fileName}</span>
          <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 hidden sm:inline">
            PDF
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2">
          {/* Page Nav */}
          <div className="flex items-center space-x-1 text-slate-500 font-mono text-[11px]">
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
              title="Previous Page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1">Page 1 of --</span>
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-40 cursor-not-allowed"
              title="Next Page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Zoom Controls */}
          <div className="flex items-center space-x-1">
            <button
              onClick={handleZoomOut}
              className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="px-1.5 py-0.5 text-[10px] font-mono text-slate-600 rounded hover:bg-slate-200"
              title="Reset Zoom"
            >
              {zoomLevel}%
            </button>
            <button
              onClick={handleZoomIn}
              className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Search & Tool Buttons */}
          <div className="flex items-center space-x-1">
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-40 cursor-not-allowed"
              title="Search Text in Proposal"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
            <button
              disabled
              className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-40 cursor-not-allowed"
              title="Fit to Width"
            >
              <Scan className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Document View Canvas Surface */}
      <div className="flex-1 bg-slate-100/80 p-6 overflow-auto relative flex items-center justify-center min-h-[420px]">
        {/* Virtual Page Canvas */}
        <div
          className="relative bg-white border border-slate-200 rounded-lg shadow-md transition-all duration-200 w-full max-w-2xl h-[560px] flex items-center justify-center p-8 text-center"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
        >
          {/* Active Evidence Highlight Overlay */}
          <EvidenceHighlightOverlay evidence={activeEvidence} />
        </div>
      </div>

      {/* Viewer Footer Bar */}
      <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-2 text-[10px] text-slate-500 flex items-center justify-between font-mono">
        <span>Coordinate Resolution: 72 DPI Vector Canvas</span>
        <span className="text-slate-400">Bounding Box Grounding Active</span>
      </div>
    </div>
  );
};
