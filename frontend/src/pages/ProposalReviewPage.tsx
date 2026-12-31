import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { DocumentPageNavigator } from '../components/DocumentPageNavigator';
import { EvidenceDocumentViewer } from '../components/EvidenceDocumentViewer';
import { FindingInspector } from '../components/FindingInspector';
import { ClarificationRequestModal } from '../components/ClarificationRequestModal';
import { useProcurement } from '../context/ProcurementContext';
import { ProposalFinding, EvidenceReference } from '../types';
import { reviewApiService } from '../services/reviewService';

export const ProposalReviewPage: React.FC = () => {
  const { projectId, proposalId } = useParams<{
    projectId: string;
    proposalId: string;
  }>();

  const { getProject, getProposalById, getRequirements, loadProjectWorkspace } = useProcurement();

  // Needed when the page is opened directly or from the global proposal list
  useEffect(() => {
    if (projectId) loadProjectWorkspace(projectId);
  }, [projectId, loadProjectWorkspace]);

  const project = projectId ? getProject(projectId) : undefined;
  const proposal = proposalId ? getProposalById(proposalId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];

  // Live Findings & Review State
  const [findings, setFindings] = useState<ProposalFinding[]>([]);
  const [activeFinding, setActiveFinding] = useState<ProposalFinding | null>(null);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceReference | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoadingFindings, setIsLoadingFindings] = useState<boolean>(true);
  const [isSubmittingAction, setIsSubmittingAction] = useState<boolean>(false);
  const [isClarificationModalOpen, setIsClarificationModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load Real Findings from Backend API
  const loadFindings = useCallback(async () => {
    if (!proposalId) return;
    try {
      setIsLoadingFindings(true);
      setErrorMessage(null);
      const data = await reviewApiService.getFindings(proposalId);
      setFindings(data);
      if (data.length > 0) {
        setActiveFinding(data[0]);
        if (data[0].evidenceReferences && data[0].evidenceReferences.length > 0) {
          setActiveEvidence(data[0].evidenceReferences[0]);
          if (data[0].evidenceReferences[0].pageNumber) {
            setCurrentPage(data[0].evidenceReferences[0].pageNumber);
          }
        }
      }
    } catch (err: any) {
      console.warn('[Review Findings Notice]', err);
      // Findings will remain empty if not yet extracted
    } finally {
      setIsLoadingFindings(false);
    }
  }, [proposalId]);

  useEffect(() => {
    loadFindings();
  }, [loadFindings]);

  if (!project || !proposal) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <FileText className="mx-auto h-12 w-12 text-slate-400 mb-3" />
        <h3 className="text-base font-bold text-slate-900">Proposal Not Found</h3>
        <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
          The requested proposal does not exist or has not been staged in this workspace.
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

  // Handle Finding Selection & Page Navigation
  const handleSelectFinding = (finding: ProposalFinding) => {
    setActiveFinding(finding);
    const firstEv = finding.evidenceReferences?.[0] || null;
    setActiveEvidence(firstEv);
    if (firstEv?.pageNumber) {
      setCurrentPage(firstEv.pageNumber);
    }
  };

  // Handle Review Action (Accept)
  const handleAcceptFinding = async (findingId: string, comment?: string) => {
    try {
      setIsSubmittingAction(true);
      setErrorMessage(null);
      await reviewApiService.submitReview(proposal.id, findingId, 'accept', 'lead_procurement_officer', comment);
      // Update local finding state
      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? { ...f, status: 'accepted', reviewedBy: 'lead_procurement_officer', reviewNotes: comment, reviewedAt: new Date().toISOString() }
            : f
        )
      );
      if (activeFinding?.id === findingId) {
        setActiveFinding((prev) =>
          prev ? { ...prev, status: 'accepted', reviewedBy: 'lead_procurement_officer', reviewNotes: comment, reviewedAt: new Date().toISOString() } : null
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to persist review decision.');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Handle Review Action (Reject)
  const handleRejectFinding = async (findingId: string, comment?: string) => {
    try {
      setIsSubmittingAction(true);
      setErrorMessage(null);
      await reviewApiService.submitReview(proposal.id, findingId, 'reject', 'lead_procurement_officer', comment);
      // Update local finding state
      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? { ...f, status: 'rejected', reviewedBy: 'lead_procurement_officer', reviewNotes: comment, reviewedAt: new Date().toISOString() }
            : f
        )
      );
      if (activeFinding?.id === findingId) {
        setActiveFinding((prev) =>
          prev ? { ...prev, status: 'rejected', reviewedBy: 'lead_procurement_officer', reviewNotes: comment, reviewedAt: new Date().toISOString() } : null
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to persist review decision.');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Handle Clarification Submit
  const handleClarificationSubmit = async (question: string, requirementId?: string, context?: string) => {
    try {
      setIsSubmittingAction(true);
      setErrorMessage(null);

      await reviewApiService.submitClarification(proposal.id, {
        proposalId: proposal.id,
        vendorId: proposal.vendorId,
        vendorName: proposal.vendorName,
        requirementId: requirementId || activeFinding?.requirementId,
        findingId: activeFinding?.id,
        question,
        additionalContext: context,
        status: 'draft',
        createdAt: new Date().toISOString(),
      });

      if (activeFinding) {
        // Also record clarification_requested review action
        await reviewApiService.submitReview(proposal.id, activeFinding.id, 'request_clarification', 'lead_procurement_officer', question);
        setFindings((prev) =>
          prev.map((f) =>
            f.id === activeFinding.id
              ? { ...f, status: 'clarification_requested', reviewedBy: 'lead_procurement_officer', reviewNotes: question }
              : f
          )
        );
        setActiveFinding((prev) =>
          prev ? { ...prev, status: 'clarification_requested', reviewedBy: 'lead_procurement_officer', reviewNotes: question } : null
        );
      }

      setIsClarificationModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to draft clarification request.');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Proposal Review Workspace"
        subtitle={`Audit extracted proposal facts against physical PDF pages for ${proposal.vendorName} (${proposal.fileName})`}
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
        badge={<StatusBadge label={isLoadingFindings ? 'in_progress' : (findings.length > 0 ? 'review-required' : 'completed')} />}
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

      {/* Error Alert */}
      {errorMessage && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="underline font-semibold hover:text-rose-950 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Three-Panel Review Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[640px]">
        {/* Left Panel: Document Navigation (3 Cols) */}
        <div className="lg:col-span-3 h-full">
          <DocumentPageNavigator
            proposal={proposal}
            currentPage={currentPage}
            totalPages={proposal.pageCount || 1}
            findings={findings}
            onPageSelect={(page) => setCurrentPage(page)}
          />
        </div>

        {/* Center Panel: Real PDF Canvas Viewer (5 Cols) */}
        <div className="lg:col-span-5 h-full">
          <EvidenceDocumentViewer
            proposal={proposal}
            currentPage={currentPage}
            onPageChange={(page) => setCurrentPage(page)}
            activeEvidence={activeEvidence}
          />
        </div>

        {/* Right Panel: Finding / Review Inspector (4 Cols) */}
        <div className="lg:col-span-4 h-full">
          <FindingInspector
            findings={findings}
            activeFinding={activeFinding}
            activeEvidence={activeEvidence}
            onSelectFinding={handleSelectFinding}
            onAccept={handleAcceptFinding}
            onReject={handleRejectFinding}
            onRequestClarification={() => setIsClarificationModalOpen(true)}
            isSubmittingAction={isSubmittingAction}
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
