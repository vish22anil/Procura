import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  Cpu,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  Hash,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { DocumentPreviewPlaceholder } from '../components/DocumentPreviewPlaceholder';
import { useProcurement } from '../context/ProcurementContext';
import { formatBytes } from '../components/FileDropzone';

export const ProposalDetailPage: React.FC = () => {
  const { projectId, proposalId } = useParams<{
    projectId: string;
    proposalId: string;
  }>();

  const { getProject, getProposalById, loadProjectWorkspace } = useProcurement();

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
          The requested proposal does not exist in local session storage.
        </p>
        <div className="mt-6">
          <Link
            to={`/procurement/${projectId}/proposals`}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Proposals</span>
          </Link>
        </div>
      </div>
    );
  }

  const pipelineStages = [
    {
      name: '1. Ingestion & Staging',
      status: 'complete',
      desc: 'PDF binary verified and registered in workspace',
    },
    {
      name: '2. Text & Table OCR',
      status: 'pending',
      desc: 'Scheduled for Procura intelligence pipeline',
    },
    {
      name: '3. Clause & Line-Item Extraction',
      status: 'pending',
      desc: 'Scheduled for Procura intelligence pipeline',
    },
    {
      name: '4. Compliance & Risk Audit',
      status: 'pending',
      desc: 'Scheduled for Procura intelligence pipeline',
    },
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
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Open Review Workspace</span>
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
              <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Native PDF Ingestion
              </span>
            </div>
            <DocumentPreviewPlaceholder proposal={proposal} />
          </div>

          {/* Proposal Meta Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Proposal Metadata & Provenance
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
                <span>Checksum: {proposal.checksum}</span>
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
              <Cpu className="h-4 w-4 text-emerald-800" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Document Processing Pipeline
              </h3>
            </div>

            <div className="space-y-3">
              {pipelineStages.map((stage, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs">
                  {stage.status === 'complete' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="h-4 w-4 text-slate-300 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div
                      className={`font-semibold ${
                        stage.status === 'complete' ? 'text-slate-900' : 'text-slate-500'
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

          {/* 2. Analysis Summary Placeholder */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Analysis Summary
            </h3>
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              <FileCheck2 className="mx-auto h-6 w-6 text-slate-400 mb-2" />
              <div className="text-xs font-semibold text-slate-700">Analysis Not Available Yet</div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Connect the Procura intelligence service to analyze pricing tables, SLA commitments, and compliance.
              </p>
            </div>
          </div>

          {/* 3. Evidence & Citations Placeholder */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Evidence & Grounding Citations
            </h3>
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              <p className="text-[11px] text-slate-500">
                No evidence citations extracted yet. Extracted clauses will appear with page and bounding coordinates here.
              </p>
            </div>
          </div>

          {/* 4. Issues & Discrepancies Placeholder */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Audit & Risk Discrepancies
            </h3>
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              <p className="text-[11px] text-slate-500">
                No audit discrepancies detected. Compliance flags against mandatory requirements will populate upon analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
