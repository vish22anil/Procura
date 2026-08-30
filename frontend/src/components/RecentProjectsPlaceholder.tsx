import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FolderGit2, FileText, ArrowUpRight, ShieldCheck, CheckCircle2, Plus, ArrowRight, FolderKanban } from 'lucide-react';
import { useProcurement } from '../context/ProcurementContext';
import { StatusBadge } from './StatusBadge';

export const RecentProjectsPlaceholder: React.FC = () => {
  const navigate = useNavigate();
  const { projects } = useProcurement();

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Card Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Recent Procurement Projects
          </h3>
          <p className="text-xs text-slate-500">
            Multi-vendor proposal evaluations and decision tracking
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {projects.length > 0 ? (
            <Link
              to="/procurement"
              className="inline-flex items-center text-xs font-semibold text-emerald-800 hover:text-emerald-950 transition-colors"
            >
              <span>View All ({projects.length})</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          ) : (
            <span className="inline-flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
              Live Sourcing Pipeline
            </span>
          )}
        </div>
      </div>

      {/* Body: Projects list or Empty State */}
      {projects.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3 border border-slate-200">
            <FolderGit2 className="h-6 w-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">
            No Procurement Projects Created Yet
          </h4>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Begin by creating your first procurement project to define requirements and evaluate participating vendors.
          </p>

          <div className="mt-4">
            <Link
              to="/procurement/new"
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-3.5 py-2 text-xs shadow-xs transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Project</span>
            </Link>
          </div>

          {/* Feature Roadmap Chips */}
          <div className="mt-8 flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
            <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
              <FileText className="h-3 w-3 mr-1 text-slate-400" />
              RFQ Ingestion & Parsing
            </span>
            <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
              <ShieldCheck className="h-3 w-3 mr-1 text-slate-400" />
              SLA & Risk Contract Matrix
            </span>
            <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
              <ArrowUpRight className="h-3 w-3 mr-1 text-slate-400" />
              Weighted Vendor Scoring
            </span>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {projects.slice(0, 5).map((project) => (
            <div
              key={project.id}
              onClick={() => navigate(`/procurement/${project.id}`)}
              className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60">
                  <FolderKanban className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 hover:text-emerald-900">
                    {project.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {project.category} • {project.requirementsCount || 0} requirements • {project.vendorsCount || 0} vendors
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <StatusBadge label={project.status} size="sm" />
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
