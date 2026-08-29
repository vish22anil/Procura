import React, { useState } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  Info,
} from 'lucide-react';
import { Modal } from './Modal';
import { FormField } from './FormField';
import { FileDropzone } from './FileDropzone';
import { Vendor } from '../types';

export type UploadUiState = 'idle' | 'selected' | 'uploading' | 'uploaded' | 'failed';

interface ProposalUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendors: Vendor[];
  onUploadSuccess: (vendorId: string, vendorName: string, file: File, notes?: string) => void;
  onNavigateToVendors?: () => void;
}

export const ProposalUploadModal: React.FC<ProposalUploadModalProps> = ({
  isOpen,
  onClose,
  vendors,
  onUploadSuccess,
  onNavigateToVendors,
}) => {
  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    vendors.length > 0 ? vendors[0].id : ''
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [uploadState, setUploadState] = useState<UploadUiState>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setSelectedFile(null);
    setNotes('');
    setUploadState('idle');
    setUploadProgress(0);
    setErrorMessage(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      setUploadState('selected');
    } else {
      setUploadState('idle');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedVendorId) {
      setErrorMessage('Please select a participating vendor.');
      return;
    }

    if (!selectedFile) {
      setErrorMessage('Please select a valid PDF proposal document.');
      return;
    }

    setErrorMessage(null);
    setUploadState('uploading');
    setUploadProgress(15);

    // Simulate realistic multi-stage upload progress
    const timer1 = setTimeout(() => setUploadProgress(45), 250);
    const timer2 = setTimeout(() => setUploadProgress(85), 550);
    const timer3 = setTimeout(() => {
      setUploadProgress(100);
      setUploadState('uploaded');

      const vendor = vendors.find((v) => v.id === selectedVendorId);
      const vendorName = vendor ? vendor.name : 'Unknown Vendor';

      onUploadSuccess(selectedVendorId, vendorName, selectedFile, notes.trim() || undefined);
    }, 900);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Upload Vendor Proposal"
      subtitle="Ingest PDF proposal document for structured evaluation and compliance auditing."
      maxWidth="lg"
    >
      {vendors.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-6 text-center space-y-4">
          <div className="mx-auto h-10 w-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-amber-950">No Vendors Registered</h4>
            <p className="mt-1 text-xs text-amber-800 max-w-sm mx-auto">
              You must register participating vendors for this procurement project before uploading their proposals.
            </p>
          </div>

          <div className="pt-2 flex justify-center space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
            {onNavigateToVendors && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onNavigateToVendors();
                }}
                className="rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
              >
                Go to Vendors Page
              </button>
            )}
          </div>
        </div>
      ) : uploadState === 'uploaded' ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center border border-emerald-200">
            <CheckCircle2 className="h-6 w-6 text-emerald-700" />
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-900">Proposal Uploaded</h4>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              The proposal document has been securely staged in your workspace.
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 max-w-md mx-auto text-left flex items-start space-x-2.5">
            <Info className="h-4 w-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Processing Notice:</strong> Automated OCR extraction, pricing breakdown, and risk analysis will begin when the Procura intelligence service is connected.
            </p>
          </div>

          <div className="pt-4 flex justify-center">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg bg-emerald-900 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Vendor Selection */}
          <FormField
            label="Participating Vendor"
            id="proposal-vendor"
            required
            helperText="Select the supplier entity associated with this proposal."
          >
            <select
              id="proposal-vendor"
              value={selectedVendorId}
              onChange={(e) => setSelectedVendorId(e.target.value)}
              disabled={uploadState === 'uploading'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 cursor-pointer disabled:bg-slate-50"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.proposalStatus})
                </option>
              ))}
            </select>
          </FormField>

          {/* Proposal Document Upload Dropzone */}
          <FormField
            label="Proposal Document (PDF)"
            id="proposal-file"
            required
            helperText="Unstructured RFQ response, technical proposal, or commercial bid."
          >
            <FileDropzone
              selectedFile={selectedFile}
              onFileSelect={handleFileChange}
              disabled={uploadState === 'uploading'}
            />
          </FormField>

          {/* Internal Notes */}
          <FormField
            label="Submission Notes (Optional)"
            id="proposal-notes"
            helperText="Optional notes on proposal revisions or delivery channels."
          >
            <textarea
              id="proposal-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={uploadState === 'uploading'}
              placeholder="e.g. Received via vendor portal revision 2 with updated SLA annexure..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 disabled:bg-slate-50"
            />
          </FormField>

          {/* Uploading Progress Bar */}
          {uploadState === 'uploading' && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-950">
                <span className="flex items-center">
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin text-emerald-700" />
                  Uploading & Staging Document...
                </span>
                <span className="font-mono">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-200/80">
                <div
                  className="h-full bg-emerald-700 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="flex items-center space-x-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={uploadState === 'uploading'}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploadState === 'uploading' || !selectedFile || !selectedVendorId}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-4 py-2 text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UploadCloud className="h-4 w-4 text-emerald-400" />
              <span>{uploadState === 'uploading' ? 'Uploading...' : 'Upload Proposal'}</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
