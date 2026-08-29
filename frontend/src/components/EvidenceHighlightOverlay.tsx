import React from 'react';
import { Target, ShieldCheck } from 'lucide-react';
import { EvidenceReference } from '../types';

interface EvidenceHighlightOverlayProps {
  evidence?: EvidenceReference | null;
}

export const EvidenceHighlightOverlay: React.FC<EvidenceHighlightOverlayProps> = ({
  evidence,
}) => {
  if (!evidence) {
    return (
      <div className="absolute inset-0 flex items-center justify-center p-6 text-center pointer-events-none">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/95 p-6 shadow-sm max-w-sm pointer-events-auto">
          <Target className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <h5 className="text-xs font-bold text-slate-800">No Evidence Selected</h5>
          <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
            Select an extracted finding from the review inspector to inspect grounding coordinates on this page.
          </p>
        </div>
      </div>
    );
  }

  // If real bounding box exists in the future
  const bbox = evidence.boundingBox;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {bbox && (
        <div
          className="absolute border-2 border-emerald-600 bg-emerald-500/15 rounded shadow-sm transition-all pointer-events-auto"
          style={{
            left: `${bbox.x1}%`,
            top: `${bbox.y1}%`,
            width: `${bbox.x2 - bbox.x1}%`,
            height: `${bbox.y2 - bbox.y1}%`,
          }}
        >
          <div className="absolute -top-6 left-0 bg-emerald-900 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center space-x-1">
            <ShieldCheck className="h-2.5 w-2.5 text-emerald-400" />
            <span>Citation {evidence.id || ''}</span>
            {evidence.confidence !== undefined && (
              <span className="text-emerald-300">
                ({Math.round(evidence.confidence * 100)}%)
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
