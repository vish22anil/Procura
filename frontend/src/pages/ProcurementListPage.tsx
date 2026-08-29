import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FolderKanban, Calendar, ArrowRight, Shield } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';
import { useHealthCheck } from '../hooks/useHealthCheck';

export const ProcurementListPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects } = useProcurement();
  const { state: apiState } = useHealthCheck();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Procurement Projects"
        subtitle="Manage sourcing initiatives, evaluate proposals, and track procurement decisions."
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects' },
        ]}
        actions={
          <Link
            to="/procurement/new"
            className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-4 py-2 text-xs shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Procurement</span>
          </Link>
        }
      />

      {/* Backend Connection Information Banner */}
      <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <Shield className="h-4 w-4 text-emerald-700" />
          <span>
            API Endpoint:{' '}
            <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-[11px]">
              GET /api/v1/procurements
            </code>
          </span>
        </div>
        <span className="text-slate-400 font-medium text-[11px]">
          {apiState === 'connected'
            ? 'Backend live (Pending procurement schema integration)'
            : 'Backend offline (Running in local client mode)'}
        </span>
      </div>

      {/* Projects List or Empty State */}
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No procurement projects yet"
          description="Create your first procurement project to begin evaluating vendors."
          action={
            <button
              onClick={() => navigate('/procurement/new')}
              className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-4 py-2 text-xs shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Procurement</span>
            </button>
          }
          footerNote="Projects will automatically sync from PostgreSQL once the backend API domain endpoints are activated."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Project Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Budget
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Deadline
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-center">
                    Entities
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/procurement/${project.id}`)}
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60">
                          <FolderKanban className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-emerald-800 transition-colors">
                            {project.name}
                          </div>
                          {project.description && (
                            <div className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">
                              {project.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-slate-700">
                        {project.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {project.budget ? (
                        <span>
                          {project.currency} {project.budget.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unset</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {project.deadline ? (
                        <div className="flex items-center text-slate-700">
                          <Calendar className="h-3.5 w-3.5 mr-1 text-slate-400" />
                          <span>{project.deadline}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">No deadline</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge label={project.status} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="inline-flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
                        <span title="Requirements Count">
                          {project.requirementsCount || 0} reqs
                        </span>
                        <span>•</span>
                        <span title="Vendors Count">
                          {project.vendorsCount || 0} vendors
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/procurement/${project.id}`}
                        className="inline-flex items-center text-xs font-semibold text-emerald-800 hover:text-emerald-950 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>Workspace</span>
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Link>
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
