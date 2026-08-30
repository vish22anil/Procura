import React from 'react';
import { ShieldCheck, HelpCircle } from 'lucide-react';
import { EvidenceReference } from '../types';

interface EvidenceHighlightOverlayProps {
  evidence?: EvidenceReference | null;
  canvasWidth?: number;
  canvasHeight?: number;
}

export const EvidenceHighlightOverlay: React.FC<EvidenceHighlightOverlayProps> = ({
  evidence,
  canvasWidth = 612,
  canvasHeight = 792,
}) => {
  if (!evidence) return null;

  const bbox = evidence.boundingBox;

  if (!bbox) {
    return (
      <div className="absolute top-4 right-4 bg-slate-900/90 text-white text-[10px] font-mono px-3 py-1.5 rounded-md shadow-md border border-slate-700 flex items-center space-x-1.5 pointer-events-auto">
        <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
        <span>Location coordinates unavailable</span>
      </div>
    );
  }

  // Calculate box dimensions whether bbox is in [0, 1] unit fraction, [0, 100] percentage, or PDF points (e.g. 612x792)
  let leftPx = 0;
  let topPx = 0;
  let widthPx = 0;
  let heightPx = 0;

  if (bbox.x2 <= 1.0 && bbox.y2 <= 1.0) {
    // Unit fractions [0, 1]
    leftPx = bbox.x1 * canvasWidth;
    topPx = bbox.y1 * canvasHeight;
    widthPx = (bbox.x2 - bbox.x1) * canvasWidth;
    heightPx = (bbox.y2 - bbox.y1) * canvasHeight;
  } else if (bbox.x2 <= 100 && bbox.y2 <= 100 && bbox.x1 < 100) {
    // Percentages [0, 100]
    leftPx = (bbox.x1 / 100) * canvasWidth;
    topPx = (bbox.y1 / 100) * canvasHeight;
    widthPx = ((bbox.x2 - bbox.x1) / 100) * canvasWidth;
    heightPx = ((bbox.y2 - bbox.y1) / 100) * canvasHeight;
  } else {
    // Standard PDF Points (assuming standard 612x792 base, scaled to rendered canvas)
    const baseWidth = 612.0;
    const baseHeight = 792.0;
    leftPx = (bbox.x1 / baseWidth) * canvasWidth;
    topPx = (bbox.y1 / baseHeight) * canvasHeight;
    widthPx = Math.max(20, ((bbox.x2 - bbox.x1) / baseWidth) * canvasWidth);
    heightPx = Math.max(15, ((bbox.y2 - bbox.y1) / baseHeight) * canvasHeight);
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute border-2 border-emerald-500 bg-emerald-500/20 rounded shadow-md pointer-events-auto transition-all animate-pulse"
        style={{
          left: `${Math.max(0, leftPx)}px`,
          top: `${Math.max(0, topPx)}px`,
          width: `${Math.min(canvasWidth, widthPx)}px`,
          height: `${Math.min(canvasHeight, heightPx)}px`,
        }}
      >
        <div className="absolute -top-6 left-0 bg-emerald-950 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center space-x-1 whitespace-nowrap">
          <ShieldCheck className="h-2.5 w-2.5 text-emerald-400" />
          <span>Grounded Citation (Page {evidence.pageNumber || '—'})</span>
          {evidence.confidence !== undefined && (
            <span className="text-emerald-300">
              ({Math.round(evidence.confidence * 100)}%)
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
