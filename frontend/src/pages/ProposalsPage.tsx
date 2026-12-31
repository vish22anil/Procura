import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  Trash2,
  Eye,
  Building2,
  Calendar,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { ProposalUploadModal } from '../components/ProposalUploadModal';
import { useProcurement } from '../context/ProcurementContext';
import { formatBytes } from '../components/FileDropzone';

export const ProposalsPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { getProposals, getVendors, addProposal, deleteProposal } = useProcurement();

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const proposals = projectId ? getProposals(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];

  const handleUploadSuccess = async (
    vendorId: string,
    vendorName: string,
    file: File,
    notes?: string
  ) => {
    if (!projectId) return;

    await addProposal({
      projectId,
      vendorId,
      vendorName,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'application/pdf',
      notes,
      file,
    });
  };

  const handleDelete = async (e: React.MouseEvent, proposalId: string) => {
    e.stopPropagation();
    await deleteProposal(proposalId);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Proposals</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Collect and manage vendor proposals for this procurement.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-semibold px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
        >
          <UploadCloud className="h-4 w-4 text-procura-700" />
          <span>Upload Proposal</span>
        </button>
      </div>

      {/* Proposals List or Empty State */}
      {proposals.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="No proposals uploaded"
          description="Upload vendor proposals to begin the evaluation process."
          action={
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-medium px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <UploadCloud className="h-4 w-4 text-procura-700" />
              <span>Upload Proposal</span>
            </button>
          }
          footerNote="Procura will process proposal documents and prepare them for structured evaluation."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Vendor
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Document
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Uploaded
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    File Size
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {proposals.map((proposal) => (
                  <tr
                    key={proposal.id}
                    onClick={() =>
                      navigate(`/procurement/${projectId}/proposals/${proposal.id}`)
                    }
                    className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                  >
                    {/* Vendor */}
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-7 w-7 rounded-md bg-procura-50 text-procura-800 flex items-center justify-center border border-procura-200/60 flex-shrink-0">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <span className="truncate max-w-[180px] group-hover:text-procura-800 transition-colors">
                          {proposal.vendorName}
                        </span>
                      </div>
                    </td>

                    {/* Document */}
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-2 text-slate-800 font-medium">
                        <FileText className="h-4 w-4 text-procura-700 flex-shrink-0" />
                        <span className="truncate max-w-xs">{proposal.fileName}</span>
                      </div>
                      {proposal.notes && (
                        <div className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                          {proposal.notes}
                        </div>
                      )}
                    </td>

                    {/* Uploaded Date */}
                    <td className="px-4 py-4 text-slate-500 font-mono text-[11px]">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span>{new Date(proposal.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* File Size */}
                    <td className="px-4 py-4 font-mono text-[11px] text-slate-600">
                      {formatBytes(proposal.fileSize)}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <StatusBadge label={proposal.processingStatus} />
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/procurement/${projectId}/proposals/${proposal.id}`);
                          }}
                          className="p-1.5 text-slate-400 hover:text-procura-800 hover:bg-procura-50 rounded-md transition-colors"
                          title="View Proposal Overview"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(proposal.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="Delete Proposal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-500/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="h-9 w-9 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Delete Proposal</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove this proposal document from the workspace?
            </p>

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => handleDelete(e, deleteConfirmId)}
                className="rounded-lg bg-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-300 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proposal Upload Modal */}
      <ProposalUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        vendors={vendors}
        onUploadSuccess={handleUploadSuccess}
        onNavigateToVendors={() => navigate(`/procurement/${projectId}/vendors`)}
      />
    </div>
  );
};
