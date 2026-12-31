import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  Search,
  FolderKanban,
  FileText,
  Eye,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';
import { procurementApiService } from '../services/procurementService';
import { proposalApiService } from '../services/proposalService';
import { Proposal } from '../types';

interface ProposalWithProject extends Proposal {
  projectName: string;
  projectCategory: string;
}

export const GlobalProposalsPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, isLoading: projectsLoading } = useProcurement();
  const [proposalsList, setProposalsList] = useState<ProposalWithProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAllProposals = async () => {
    setIsLoading(true);
    try {
      const allProps: ProposalWithProject[] = [];
      for (const proj of projects) {
        try {
          const [props, vendors] = await Promise.all([
            proposalApiService.getProposals(proj.id),
            procurementApiService.getVendors(proj.id),
          ]);
          for (const p of props) {
            allProps.push({
              ...p,
              vendorName: vendors.find((v) => v.id === p.vendorId)?.name ?? p.vendorName,
              projectName: proj.name,
              projectCategory: proj.category,
            });
          }
        } catch {
          // Ignore individual project errors
        }
      }
      setProposalsList(allProps);
    } catch {
      // Keep empty if failed
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!projectsLoading) {
      fetchAllProposals();
    }
  }, [projects, projectsLoading]);

  const filteredProposals = proposalsList.filter((p) => {
    return (
      p.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const evaluatedCount = proposalsList.filter((p) => String(p.processingStatus).toLowerCase() === 'evaluated').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Proposals"
        subtitle="Every supplier PDF you have uploaded, in one place."
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Proposals' }]}
        actions={
          <button
            onClick={fetchAllProposals}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2 text-xs shadow-xs transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-procura-700' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Proposals</span>
            <div className="h-8 w-8 rounded-lg bg-procura-50 text-procura-800 flex items-center justify-center">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{proposalsList.length}</div>
          <div className="mt-1 text-xs text-slate-500">Across {projects.length} projects</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Files Protected</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{proposalsList.filter((p) => p.checksum).length}</div>
          <div className="mt-1 text-xs text-slate-500">Any later change can be detected</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scored</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{evaluatedCount}</div>
          <div className="mt-1 text-xs text-slate-500">Ready to compare</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search proposal document, supplier, or project..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-procura-700/20 focus:border-procura-700"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Showing {filteredProposals.length} proposal{filteredProposals.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Proposals Table */}
      {isLoading || projectsLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-procura-700 mb-2" />
          <p className="text-xs text-slate-500">Loading proposal repository from database...</p>
        </div>
      ) : filteredProposals.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <FileText className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <h4 className="text-sm font-semibold text-slate-800">No proposals found</h4>
          <p className="mt-1 text-xs text-slate-500">
            {searchQuery ? 'Try adjusting your search criteria.' : 'Upload vendor PDF proposals in a project workspace.'}
          </p>
          <div className="mt-4">
            <Link
              to="/procurement"
              className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-medium px-4 py-2 text-xs shadow-xs transition-colors"
            >
              <span>Go to Procurement Projects</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Proposal Document</th>
                  <th scope="col" className="px-6 py-3.5">Supplier</th>
                  <th scope="col" className="px-6 py-3.5">Project</th>
                  <th scope="col" className="px-6 py-3.5">File Fingerprint</th>
                  <th scope="col" className="px-6 py-3.5">Status</th>
                  <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredProposals.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-procura-50 text-procura-800 flex items-center justify-center border border-procura-200/60">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{prop.fileName}</div>
                          <div className="text-[11px] text-slate-400">
                            {prop.fileSize ? `${(prop.fileSize / 1024).toFixed(1)} KB` : 'PDF'} • Uploaded {prop.uploadedAt?.slice(0, 10) || 'Recently'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{prop.vendorName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/procurement/${prop.projectId}/proposals`}
                        className="font-medium text-slate-900 hover:text-procura-900 transition-colors inline-flex items-center space-x-1"
                      >
                        <FolderKanban className="h-3.5 w-3.5 text-procura-700" />
                        <span>{prop.projectName}</span>
                      </Link>
                      <div className="text-[11px] text-slate-400">{prop.projectCategory}</div>
                    </td>
                    <td className="px-6 py-4">
                      {prop.checksum ? (
                        <div className="flex items-center space-x-1 font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-1 rounded w-fit border border-slate-200">
                          <ShieldCheck className="h-3 w-3 text-procura-600 flex-shrink-0" />
                          <span>{prop.checksum.slice(0, 12)}...</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Valid</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge label={prop.processingStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center space-x-2">
                        <button
                          onClick={() => navigate(`/procurement/${prop.projectId}/proposals/${prop.id}/review`)}
                          className="inline-flex items-center space-x-1 text-xs font-semibold text-procura-800 hover:text-procura-950 bg-procura-50 hover:bg-procura-100 px-2.5 py-1 rounded transition-colors"
                          title="Check the values against the PDF"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Review PDF</span>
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
    </div>
  );
};
