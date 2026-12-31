import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  Scan,
  RotateCw,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { Proposal, EvidenceReference } from '../types';
import { EvidenceHighlightOverlay } from './EvidenceHighlightOverlay';

import { API_BASE_URL, authHeaders } from '../services/api';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';

// Served with the app, so PDF viewing also works on networks that block public CDNs
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

interface EvidenceDocumentViewerProps {
  proposal: Proposal;
  currentPage: number;
  onPageChange: (page: number) => void;
  activeEvidence?: EvidenceReference | null;
}

const VIEWER_PADDING = 32;

const fitScale = (containerWidth: number, pageWidth: number) =>
  Number(Math.max(0.5, Math.min(2, (containerWidth - VIEWER_PADDING - 2) / pageWidth)).toFixed(2));

export const EvidenceDocumentViewer: React.FC<EvidenceDocumentViewerProps> = ({
  proposal,
  currentPage,
  onPageChange,
  activeEvidence,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(true);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({
    width: 612,
    height: 792,
  });

  const renderTaskRef = useRef<any>(null);

  // 1. Load PDF Document from Backend API
  const loadPdf = useCallback(async () => {
    try {
      setIsLoadingPdf(true);
      setError(null);

      const documentUrl = `${API_BASE_URL}/proposals/${proposal.id}/document`;
      const loadingTask = pdfjsLib.getDocument({
        url: documentUrl,
        httpHeaders: authHeaders(),
        withCredentials: false,
      });

      const doc = await loadingTask.promise;

      // Start with the whole page width visible
      const firstPage = await doc.getPage(1);
      if (containerRef.current) {
        setScale(fitScale(containerRef.current.clientWidth, firstPage.getViewport({ scale: 1 }).width));
      }
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
    } catch (err: any) {
      console.warn('[PDF Viewer Error]', err);
      setError(err.message || 'Failed to load PDF document from server.');
    } finally {
      setIsLoadingPdf(false);
    }
  }, [proposal.id]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // 2. Render Current Page onto HTML5 Canvas
  const renderCurrentPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    try {
      setIsRenderingPage(true);

      // Cancel any ongoing render task
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const validPageNumber = Math.max(1, Math.min(currentPage, totalPages || 1));
      const page = await pdfDoc.getPage(validPageNumber);

      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;
      setPageDimensions({ width: viewport.width, height: viewport.height });

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      const renderTask = page.render(renderContext);
      renderTaskRef.current = renderTask;

      await renderTask.promise;
    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException') {
        console.warn('[Page Render Notice]', err);
      }
    } finally {
      setIsRenderingPage(false);
    }
  }, [pdfDoc, currentPage, scale, totalPages]);

  useEffect(() => {
    renderCurrentPage();
  }, [renderCurrentPage]);

  // Auto-jump to evidence page when evidence is selected
  useEffect(() => {
    if (activeEvidence?.pageNumber && activeEvidence.pageNumber !== currentPage) {
      onPageChange(activeEvidence.pageNumber);
    }
  }, [activeEvidence, currentPage, onPageChange]);

  // Controls
  const handlePrevPage = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.2, 2.5));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.5));
  const handleResetZoom = () => setScale(1.2);

  const handleFitToWidth = () => {
    if (containerRef.current && pageDimensions.width > 0) {
      setScale(fitScale(containerRef.current.clientWidth, pageDimensions.width / scale));
    }
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Viewer Toolbar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs text-slate-600 select-none">
        {/* Document Info */}
        <div className="flex min-w-0 items-center space-x-2">
          <FileText className="h-4 w-4 text-procura-800 flex-shrink-0" />
          <span className="font-bold text-slate-800 truncate text-xs">{proposal.fileName}</span>
          <span className="text-[10px] font-mono text-procura-800 bg-procura-50 px-1.5 py-0.5 rounded border border-procura-200 hidden sm:inline">
            PDF
          </span>
        </div>

        {/* Controls */}
        <div className="flex flex-shrink-0 items-center space-x-2 whitespace-nowrap">
          {/* Page Nav */}
          <div className="flex items-center space-x-1 text-slate-700 font-mono text-[11px]">
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1 || isLoadingPdf}
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="px-1 font-semibold">
              Page {totalPages > 0 ? currentPage : 0} of {totalPages}
            </span>

            <button
              onClick={handleNextPage}
              disabled={currentPage >= totalPages || isLoadingPdf}
              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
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
              className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="px-1.5 py-0.5 text-[10px] font-mono text-slate-600 rounded hover:bg-slate-200 cursor-pointer"
              title="Reset Zoom"
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              onClick={handleZoomIn}
              className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Fit to Width */}
          <button
            onClick={handleFitToWidth}
            className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            title="Fit to Width"
          >
            <Scan className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Document View Canvas Surface */}
      <div
        ref={containerRef}
        className="flex-1 bg-slate-100/80 p-4 overflow-auto relative flex items-start min-h-[440px]"
      >
        {isLoadingPdf ? (
          <div className="m-auto flex flex-col items-center justify-center h-64 space-y-2 text-slate-500">
            <RotateCw className="h-6 w-6 animate-spin text-procura-800" />
            <span className="text-xs font-semibold">Opening the PDF...</span>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center max-w-sm space-y-3 shadow-xs m-auto">
            <AlertTriangle className="h-8 w-8 text-rose-500 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">Document Unavailable</h4>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
            <button
              onClick={loadPdf}
              className="inline-flex items-center space-x-1 text-xs font-semibold text-procura-800 underline hover:text-procura-950 cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5 mr-1" />
              Retry Loading PDF
            </button>
          </div>
        ) : (
          <div
            className="relative mx-auto flex-shrink-0 bg-white rounded-lg shadow-lg"
            style={{ width: pageDimensions.width, height: pageDimensions.height }}
          >
            {/* Real PDF Canvas */}
            <canvas ref={canvasRef} className="block rounded-lg" />

            {/* Active Evidence Bounding Box Overlay */}
            {activeEvidence && activeEvidence.pageNumber === currentPage && (
              <EvidenceHighlightOverlay
                evidence={activeEvidence}
                canvasWidth={pageDimensions.width}
                canvasHeight={pageDimensions.height}
              />
            )}

            {isRenderingPage && (
              <div className="absolute inset-0 bg-white/40 flex items-center justify-center rounded-lg">
                <RotateCw className="h-5 w-5 animate-spin text-procura-800" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Viewer Footer Bar */}
      <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-2 text-[10px] text-slate-500 flex items-center justify-between font-mono">
        <div className="flex items-center space-x-2">
          <Layers className="h-3.5 w-3.5 text-procura-700" />
          <span>Page {currentPage} of {totalPages}</span>
        </div>
        <span className="text-slate-400">
          {activeEvidence?.boundingBox ? 'The value is highlighted' : 'Pick a value to highlight it'}
        </span>
      </div>
    </div>
  );
};
