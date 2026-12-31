import React from 'react';
import { Link } from 'react-router-dom';
import {
  ListChecks,
  Building2,
  FileSpreadsheet,
  Cpu,
  FileText,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ProcurementProject } from '../types';
import { useProcurement } from '../context/ProcurementContext';

interface WorkspaceOverviewTabProps {
  project: ProcurementProject;
}

export const WorkspaceOverviewTab: React.FC<WorkspaceOverviewTabProps> = ({ project }) => {
  const { getProposals } = useProcurement();
  const proposals = getProposals(project.id);

  return (
    <div className="space-y-6">
      {/* Scope and Objectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Project Scope & Description */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Target className="h-4 w-4 text-procura-700" />
            <span>Procurement Scope & Context</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {project.description || (
              <span className="text-slate-400 italic">
                No description provided for this procurement project.
              </span>
            )}
          </p>
        </div>

        {/* Evaluation Objectives */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <ShieldCheck className="h-4 w-4 text-procura-700" />
            <span>Evaluation Criteria & Targets</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {project.evaluationObjective || (
              <span className="text-slate-400 italic">
                No specific evaluation objective recorded.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Project Execution Workflow Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
          Procurement Execution Pipeline
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Step 1: Requirements */}
          <Link
            to={`/procurement/${project.id}/requirements`}
            className="group rounded-lg border border-procura-200 bg-procura-50/40 p-4 transition-all hover:bg-procura-50 hover:shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-procura-800">
                1. Requirements
              </span>
              <ListChecks className="h-4 w-4 text-procura-600" />
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-procura-900">
              Define Criteria
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {project.requirementsCount || 0} criteria configured
            </p>
          </Link>

          {/* Step 2: Vendors */}
          <Link
            to={`/procurement/${project.id}/vendors`}
            className="group rounded-lg border border-procura-200 bg-procura-50/40 p-4 transition-all hover:bg-procura-50 hover:shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-procura-800">
                2. Vendors
              </span>
              <Building2 className="h-4 w-4 text-procura-600" />
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-procura-900">
              Manage Suppliers
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {project.vendorsCount || 0} vendors registered
            </p>
          </Link>

          {/* Step 3: Proposals */}
          <Link
            to={`/procurement/${project.id}/proposals`}
            className="group rounded-lg border border-procura-200 bg-procura-50/40 p-4 transition-all hover:bg-procura-50 hover:shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-procura-800">
                3. Proposals
              </span>
              <FileSpreadsheet className="h-4 w-4 text-procura-600" />
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-procura-900">
              Upload Proposals
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {proposals.length} submissions uploaded
            </p>
          </Link>

          {/* Step 4: Evaluation */}
          <Link
            to={`/procurement/${project.id}/evaluation`}
            className="group rounded-lg border border-procura-200 bg-procura-50/40 p-4 transition-all hover:bg-procura-50 hover:shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-procura-800">
                4. Evaluation
              </span>
              <Cpu className="h-4 w-4 text-procura-600" />
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-procura-900">
              Compare Suppliers
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Multi-vendor comparison
            </p>
          </Link>

          {/* Step 5: Reports & Decision */}
          <Link
            to={`/procurement/${project.id}/reports`}
            className="group rounded-lg border border-procura-200 bg-procura-50/40 p-4 transition-all hover:bg-procura-50 hover:shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-procura-800">
                5. Reports & Export
              </span>
              <FileText className="h-4 w-4 text-procura-600" />
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-procura-900">
              Executive Brief
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              PDF/CSV decision export
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};
