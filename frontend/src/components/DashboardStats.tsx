import React from 'react';
import { FolderKanban, Building2, FileSpreadsheet, Clock, AlertCircle } from 'lucide-react';
import { MetricCardData } from '../types';

export const DashboardStats: React.FC = () => {
  const metrics: MetricCardData[] = [
    {
      id: 'active-projects',
      label: 'Active Procurement Projects',
      value: '--',
      description: 'Awaiting backend pipeline connection',
      isPlaceholder: true,
    },
    {
      id: 'vendors-evaluated',
      label: 'Vendors Evaluated',
      value: '--',
      description: 'Vendor registry schema in development',
      isPlaceholder: true,
    },
    {
      id: 'proposals-analyzed',
      label: 'Proposals Analyzed',
      value: '--',
      description: 'Document extraction engine in development',
      isPlaceholder: true,
    },
    {
      id: 'decisions-pending',
      label: 'Decisions Pending',
      value: '--',
      description: 'Decision matrix scoring in development',
      isPlaceholder: true,
    },
  ];

  const getMetricIcon = (id: string) => {
    switch (id) {
      case 'active-projects':
        return <FolderKanban className="h-5 w-5 text-emerald-700" />;
      case 'vendors-evaluated':
        return <Building2 className="h-5 w-5 text-teal-700" />;
      case 'proposals-analyzed':
        return <FileSpreadsheet className="h-5 w-5 text-cyan-700" />;
      case 'decisions-pending':
        return <Clock className="h-5 w-5 text-amber-700" />;
      default:
        return <FolderKanban className="h-5 w-5 text-slate-700" />;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Executive Pipeline Metrics
        </h3>
        <span className="inline-flex items-center text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          <AlertCircle className="h-3 w-3 mr-1 text-slate-400" />
          Foundation Mode (Awaiting API Data Sync)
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
                {getMetricIcon(metric.id)}
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-2xl font-bold tracking-tight text-slate-800 font-mono">
                {metric.value}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
                Placeholder
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              {metric.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
