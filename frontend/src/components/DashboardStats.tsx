import React from 'react';
import { FolderKanban, Building2, FileSpreadsheet, ListChecks, CheckCircle2 } from 'lucide-react';
import { useProcurement } from '../context/ProcurementContext';

export const DashboardStats: React.FC = () => {
  const { projects } = useProcurement();

  const totalProjects = projects.length;
  const totalVendors = projects.reduce((acc, p) => acc + (p.vendorsCount || 0), 0);
  const totalProposals = projects.reduce((acc, p) => acc + (p.proposalsCount || 0), 0);
  const totalRequirements = projects.reduce((acc, p) => acc + (p.requirementsCount || 0), 0);

  const metrics = [
    {
      id: 'active-projects',
      label: 'Procurement Projects',
      value: totalProjects,
      description: `${projects.filter(p => p.status === 'Active').length} active sourcing events`,
      icon: <FolderKanban className="h-5 w-5 text-emerald-700" />,
    },
    {
      id: 'requirements-configured',
      label: 'Requirements Defined',
      value: totalRequirements,
      description: 'Audit & compliance benchmarks',
      icon: <ListChecks className="h-5 w-5 text-teal-700" />,
    },
    {
      id: 'vendors-participating',
      label: 'Participating Vendors',
      value: totalVendors,
      description: 'Registered supplier entities',
      icon: <Building2 className="h-5 w-5 text-cyan-700" />,
    },
    {
      id: 'proposals-ingested',
      label: 'Proposals Staged',
      value: totalProposals,
      description: 'PDF submissions in database',
      icon: <FileSpreadsheet className="h-5 w-5 text-amber-700" />,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Executive Pipeline Metrics
        </h3>
        <span className="inline-flex items-center text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-700" />
          Live Relational Metrics
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium text-slate-600 line-clamp-1">
                {metric.label}
              </span>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                {metric.icon}
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
                {metric.value}
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                Live
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {metric.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
