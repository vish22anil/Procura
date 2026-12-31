import React from 'react';
import { ShieldCheck, Target } from 'lucide-react';
import { EvidenceReference } from '../types';

interface EvidenceCardProps {
  evidence?: EvidenceReference | null;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({ evidence }) => {
  if (!evidence) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center space-y-1">
        <Target className="mx-auto h-5 w-5 text-slate-400 mb-1" />
        <h6 className="text-xs font-bold text-slate-800">No Evidence Attached</h6>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Evidence citations with source document references will appear after proposal analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs">
      {/* Evidence Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center space-x-1.5 font-bold text-slate-900 text-xs">
          <ShieldCheck className="h-4 w-4 text-procura-700" />
          <span>Grounding Citation {evidence.id ? `#${evidence.id}` : ''}</span>
        </div>

        {evidence.confidence !== undefined && (
          <span className="text-[10px] font-mono font-bold text-procura-800 bg-procura-50 px-2 py-0.5 rounded border border-procura-200">
            {Math.round(evidence.confidence * 100)}% Match Confidence
          </span>
        )}
      </div>

      {/* Quoted Text Excerpt */}
      {evidence.quotedText ? (
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-slate-700 font-mono text-[11px] leading-relaxed italic">
          "{evidence.quotedText}"
        </div>
      ) : (
        <div className="text-[11px] text-slate-400 italic">No quoted text snippet.</div>
      )}

      {/* Provenance Metadata Grid */}
      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1">
        <div>
          <span className="text-slate-400 block text-[10px]">Source Document:</span>
          <span className="font-semibold text-slate-800 truncate block">
            {evidence.documentName || 'Proposal Document'}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px]">Page Reference:</span>
          <span className="font-semibold text-slate-800 block">
            {evidence.pageNumber ? `Page ${evidence.pageNumber}` : 'Page — (Pending)'}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px]">Extraction Method:</span>
          <span className="font-mono text-slate-700 block">
            {evidence.extractionMethod || 'OCR Parser'}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px]">Coordinate Box:</span>
          <span className="font-mono text-slate-700 block">
            {evidence.boundingBox
              ? `[${evidence.boundingBox.x1}, ${evidence.boundingBox.y1}, ${evidence.boundingBox.x2}, ${evidence.boundingBox.y2}]`
              : 'Unset'}
          </span>
        </div>
      </div>
    </div>
  );
};
