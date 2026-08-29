import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react';
import {
  MAX_PROPOSAL_FILE_SIZE_BYTES,
  MAX_PROPOSAL_FILE_SIZE_LABEL,
  ALLOWED_PROPOSAL_MIME_TYPES,
} from '../types/proposal';

interface FileDropzoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  selectedFile,
  onFileSelect,
  disabled = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);

    // 1. File Type Validation (strictly PDF)
    const isPdfType =
      ALLOWED_PROPOSAL_MIME_TYPES.includes(file.type) ||
      file.name.toLowerCase().endsWith('.pdf');

    if (!isPdfType) {
      setErrorMessage('Invalid file format. Only PDF proposal documents are supported.');
      onFileSelect(null);
      return false;
    }

    // 2. File Size Validation
    if (file.size > MAX_PROPOSAL_FILE_SIZE_BYTES) {
      setErrorMessage(
        `File exceeds the ${MAX_PROPOSAL_FILE_SIZE_LABEL} limit (${formatBytes(file.size)}).`
      );
      onFileSelect(null);
      return false;
    }

    onFileSelect(file);
    return true;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileInputChange}
        disabled={disabled}
      />

      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer select-none ${
            isDragOver
              ? 'border-emerald-600 bg-emerald-50/70 scale-[0.99]'
              : 'border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-400'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="rounded-full bg-white p-3 shadow-xs border border-slate-200 mb-3 text-emerald-800">
            <UploadCloud className="h-6 w-6" />
          </div>

          <div className="text-xs font-semibold text-slate-800">
            Drag and drop proposal here <span className="font-normal text-slate-500">or</span>{' '}
            <span className="text-emerald-800 underline underline-offset-2">Browse files</span>
          </div>

          <p className="mt-1 text-[11px] text-slate-400">
            Supported format: <strong>PDF</strong> (Max size: {MAX_PROPOSAL_FILE_SIZE_LABEL})
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-900 flex items-center justify-center border border-emerald-200 flex-shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {selectedFile.name}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                {formatBytes(selectedFile.size)} • PDF Document
              </div>
            </div>
          </div>

          {!disabled && (
            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 px-2 py-1 rounded hover:bg-emerald-100 transition-colors"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-colors"
                title="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center space-x-1.5 text-xs text-red-600 font-medium">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
