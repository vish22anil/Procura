import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { DocumentPageNavigator } from '../components/DocumentPageNavigator';
import { EvidenceDocumentViewer } from '../components/EvidenceDocumentViewer';
import { FindingInspector } from '../components/FindingInspector';
import { ClarificationRequestModal } from '../components/ClarificationRequestModal';
import { useProcurement } from '../context/ProcurementContext';
import { ProposalFinding, EvidenceReference } from '../types';

export const ProposalReviewPage: React.FC = () => {
  const { projectId, proposalId } = useParams<{
    projectId: string;
    proposalId: string;
  }>();

  const { getProject, getProposalById, getRequirements } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const proposal = proposalId ? getProposalById(proposalId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];

  const [activeFinding] = useState<ProposalFinding | null>(null);
  const [activeEvidence] = useState<EvidenceReference | null>(null);
  const [isClarificationModalOpen, setIsClarificationModalOpen] = useState(false);

  if (!project || !proposal) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <FileText className="mx-auto h-12 w-12 text-slate-400 mb-3" />
        <h3 className="text-base font-bold text-slate-900">Proposal Not Found</h3>
        <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
          The requested proposal does not exist in local session storage.
        </p>
        <div className="mt-6">
          <Link
            to={projectId ? `/procurement/${projectId}/proposals` : '/procurement'}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Proposals</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleClarificationSubmit = (question: string, requirementId?: string, context?: string) => {
    // Stage clarification request
    console.info('Clarification submitted:', { question, requirementId, context });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Proposal Review"
        subtitle={`Review extracted findings against source evidence for ${proposal.vendorName} (${proposal.fileName})`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects', path: '/procurement' },
          { label: project.name, path: `/procurement/${project.id}` },
          { label: 'Proposals', path: `/procurement/${project.id}/proposals` },
          {
            label: proposal.fileName,
            path: `/procurement/${project.id}/proposals/${proposal.id}`,
          },
          { label: 'Human Review' },
        ]}
        badge={<StatusBadge label="review-required" />}
        actions={
          <div className="flex items-center space-x-3">
            <span className="hidden sm:inline-flex items-center text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
              <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-700" />
              Human-in-the-Loop Active
            </span>
            <Link
              to={`/procurement/${project.id}/proposals/${proposal.id}`}
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Proposal Overview</span>
            </Link>
          </div>
        }
      />

      {/* Three-Panel Review Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[620px]">
        {/* Left Panel: Document Navigation (3 Cols) */}
        <div className="lg:col-span-3 h-full">
          <DocumentPageNavigator proposal={proposal} />
        </div>

        {/* Center Panel: Document Evidence Viewer (5 Cols) */}
        <div className="lg:col-span-5 h-full">
          <EvidenceDocumentViewer
            proposal={proposal}
            activeEvidence={activeEvidence}
          />
        </div>

        {/* Right Panel: Finding / Review Inspector (4 Cols) */}
        <div className="lg:col-span-4 h-full">
          <FindingInspector
            finding={activeFinding}
            activeEvidence={activeEvidence}
            onRequestClarification={() => setIsClarificationModalOpen(true)}
          />
        </div>
      </div>

      {/* Clarification Request Modal */}
      <ClarificationRequestModal
        isOpen={isClarificationModalOpen}
        onClose={() => setIsClarificationModalOpen(false)}
        proposal={proposal}
        requirements={requirements}
        onSubmitClarification={handleClarificationSubmit}
      />
    </div>
  );
};
