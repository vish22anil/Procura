import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Search,
  FolderKanban,
  Mail,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Users,
  FileSpreadsheet,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';
import { procurementApiService } from '../services/procurementService';
import { Vendor } from '../types';

interface VendorWithProject extends Vendor {
  projectName: string;
  projectCategory: string;
  projectStatus: string;
}

export const GlobalVendorsPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, isLoading: projectsLoading } = useProcurement();
  const [vendorsList, setVendorsList] = useState<VendorWithProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchAllVendors = async () => {
    setIsLoading(true);
    try {
      const allVendors: VendorWithProject[] = [];
      for (const proj of projects) {
        try {
          const vendors = await procurementApiService.getVendors(proj.id);
          for (const v of vendors) {
            allVendors.push({
              ...v,
              projectName: proj.name,
              projectCategory: proj.category,
              projectStatus: proj.status,
            });
          }
        } catch {
          // Ignore individual project fetch errors
        }
      }
      setVendorsList(allVendors);
    } catch {
      // Keep empty if failed
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!projectsLoading) {
      fetchAllVendors();
    }
  }, [projects, projectsLoading]);

  const filteredVendors = vendorsList.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.contactEmail && v.contactEmail.toLowerCase().includes(searchQuery.toLowerCase())) ||
      v.projectName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || v.proposalStatus.toLowerCase().replace(' ', '_') === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const evaluatedCount = vendorsList.filter((v) => v.proposalStatus === 'Evaluated').length;
  const submittedCount = vendorsList.filter((v) => v.proposalStatus === 'Submitted' || v.proposalStatus === 'Evaluated').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Supplier Directory"
        subtitle="Manage participating vendors across all procurement projects and track proposal submission statuses."
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Vendors' }]}
        actions={
          <button
            onClick={fetchAllVendors}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2 text-xs shadow-xs transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-emerald-700' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered Suppliers</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{vendorsList.length}</div>
          <div className="mt-1 text-xs text-slate-500">Across {projects.length} sourcing initiatives</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Proposals Staged</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{submittedCount}</div>
          <div className="mt-1 text-xs text-slate-500">PDF proposals uploaded</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Evaluated Suppliers</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{evaluatedCount}</div>
          <div className="mt-1 text-xs text-slate-500">Scored by deterministic engine</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search supplier, email, or project..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="NO_PROPOSAL">No proposal</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="EVALUATED">Evaluated</option>
          </select>
        </div>
      </div>

      {/* Vendors Table */}
      {isLoading || projectsLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-emerald-700 mb-2" />
          <p className="text-xs text-slate-500">Aggregating supplier directory from database...</p>
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <Building2 className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <h4 className="text-sm font-semibold text-slate-800">No suppliers found</h4>
          <p className="mt-1 text-xs text-slate-500">
            {searchQuery ? 'Try adjusting your search criteria.' : 'Create a procurement project to register participating vendors.'}
          </p>
          <div className="mt-4">
            <Link
              to="/procurement/new"
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-4 py-2 text-xs shadow-xs transition-colors"
            >
              <span>Create Procurement Project</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Supplier Name</th>
                  <th scope="col" className="px-6 py-3.5">Contact Information</th>
                  <th scope="col" className="px-6 py-3.5">Associated Sourcing Project</th>
                  <th scope="col" className="px-6 py-3.5">Proposal Status</th>
                  <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredVendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs border border-slate-200/80">
                          {vendor.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{vendor.name}</div>
                          {vendor.description && (
                            <div className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">{vendor.description}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {vendor.contactEmail ? (
                        <div className="flex items-center space-x-1.5 text-slate-600">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>{vendor.contactEmail}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No email registered</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/procurement/${vendor.projectId}/vendors`}
                        className="font-medium text-slate-900 hover:text-emerald-900 transition-colors inline-flex items-center space-x-1"
                      >
                        <FolderKanban className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{vendor.projectName}</span>
                      </Link>
                      <div className="text-[11px] text-slate-400">{vendor.projectCategory}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge label={vendor.proposalStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => navigate(`/procurement/${vendor.projectId}/vendors`)}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 transition-colors"
                      >
                        <span>Workspace</span>
                        <ExternalLink className="h-3.5 w-3.5 ml-0.5" />
                      </button>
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
