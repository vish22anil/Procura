import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  Cpu,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Hash,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { EvidenceDocumentViewer } from '../components/EvidenceDocumentViewer';
import { useProcurement } from '../context/ProcurementContext';
import { formatBytes } from '../components/FileDropzone';

export const ProposalDetailPage: React.FC = () => {
  const { projectId, proposalId } = useParams<{
    projectId: string;
    proposalId: string;
  }>();

  const { getProject, getProposalById, loadProjectWorkspace } = useProcurement();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (projectId) loadProjectWorkspace(projectId);
  }, [projectId, loadProjectWorkspace]);

  const project = projectId ? getProject(projectId) : undefined;
  const proposal = proposalId ? getProposalById(proposalId) : undefined;

  if (!proposal || !project) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <FileText className="mx-auto h-12 w-12 text-slate-400 mb-3" />
        <h3 className="text-base font-bold text-slate-900">Proposal Not Found</h3>
        <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
          The requested proposal could not be found.
        </p>
        <div className="mt-6">
          <Link
            to={`/procurement/${projectId}/proposals`}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 px-4 py-2 text-xs font-semibold text-procura-900 hover:bg-procura-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Proposals</span>
          </Link>
        </div>
      </div>
    );
  }

  const status = String(proposal.processingStatus).toLowerCase();
  const isScored = status === 'evaluated';
  const isRead = isScored || status === 'extracted';
  const pipelineStages = [
    { name: '1. PDF uploaded', done: true, desc: 'The file is saved' },
    {
      name: '2. Values read from the PDF',
      done: isRead,
      desc:
        status === 'failed'
          ? 'The PDF could not be read'
          : status === 'ocr_required'
            ? 'This is a scanned PDF and its text could not be read'
            : 'Price, delivery, warranty and certificates',
    },
    { name: '3. Compared with your requirements', done: isScored, desc: 'Run this from the Evaluation tab' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title={proposal.fileName}
        subtitle={`Proposal submitted by ${proposal.vendorName} for ${project.name}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects', path: '/procurement' },
          { label: project.name, path: `/procurement/${project.id}` },
          { label: 'Proposals', path: `/procurement/${project.id}/proposals` },
          { label: proposal.fileName },
        ]}
        badge={<StatusBadge label={proposal.processingStatus} />}
        actions={
          <div className="flex items-center space-x-3">
            <Link
              to={`/procurement/${project.id}/proposals/${proposal.id}/review`}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-semibold px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-procura-700" />
              <span>Check the values</span>
              <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
            </Link>

            <Link
              to={`/procurement/${project.id}/proposals`}
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Proposals</span>
            </Link>
          </div>
        }
      />

      {/* Grid: Overview & Pipeline Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Document Preview & Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Document Preview Shell */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Document Viewer
              </h3>
              <span className="text-[11px] font-medium text-procura-800 bg-procura-50 px-2 py-0.5 rounded border border-procura-200">
                Original PDF
              </span>
            </div>
            <EvidenceDocumentViewer proposal={proposal} currentPage={currentPage} onPageChange={setCurrentPage} />
          </div>

          {/* Proposal Meta Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Proposal details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Vendor Name</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {proposal.vendorName}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Uploaded Date</span>
                <span className="font-semibold text-slate-900 mt-0.5 block font-mono">
                  {new Date(proposal.uploadedAt).toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">File Size & Format</span>
                <span className="font-semibold text-slate-900 mt-0.5 block font-mono">
                  {formatBytes(proposal.fileSize)} (PDF)
                </span>
              </div>
            </div>

            {proposal.checksum && (
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-mono flex items-center space-x-1.5">
                <Hash className="h-3.5 w-3.5 text-slate-400" />
                <span>File fingerprint: {proposal.checksum}</span>
              </div>
            )}

            {proposal.notes && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                <span className="font-semibold block text-slate-800 mb-0.5">Notes:</span>
                <p>{proposal.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Processing Pipeline, Analysis Summary, Evidence, Issues */}
        <div className="space-y-6">
          {/* 1. Processing Pipeline Status */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2">
              <Cpu className="h-4 w-4 text-procura-800" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Progress
              </h3>
            </div>

            <div className="space-y-3">
              {pipelineStages.map((stage, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs">
                  {stage.done ? (
                    <CheckCircle2 className="h-4 w-4 text-procura-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="h-4 w-4 text-slate-300 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div
                      className={`font-semibold ${
                        stage.done ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {stage.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{stage.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-500">Next step</h3>
            <p className="text-slate-600">
              {isRead
                ? 'Check each value against the PDF page it came from, then accept or reject it.'
                : 'The values will be ready to check once the PDF has been read.'}
            </p>
            {isRead && (
              <Link
                to={`/procurement/${project.id}/proposals/${proposal.id}/review`}
                className="inline-flex font-semibold text-procura-800 underline"
              >
                Check the values
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
