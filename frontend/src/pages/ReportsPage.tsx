import React from 'react';
import { useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { ExecutiveSummaryReportCard } from '../components/ExecutiveSummaryReportCard';
import { DimensionEvaluationCards } from '../components/DimensionEvaluationCards';
import { AuditTrailTimeline } from '../components/AuditTrailTimeline';
import { ExportCenterPanel } from '../components/ExportCenterPanel';
import { useProcurement } from '../context/ProcurementContext';

export const ReportsPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  if (!project) return null;

  return (
    <div className="space-y-8">
      {/* Header and Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-base font-bold text-slate-900">Reports & Export</h2>
            <StatusBadge label="ready" />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate decision-ready procurement reports from verified project data.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
          <FileText className="h-3.5 w-3.5 text-slate-400" />
          <span>Report Status: Draft Ready</span>
        </div>
      </div>

      {/* 1. Executive Summary Preview */}
      <ExecutiveSummaryReportCard
        project={project}
        requirements={requirements}
        vendors={vendors}
        proposals={proposals}
      />

      {/* 2. Evaluation Summary */}
      <DimensionEvaluationCards />

      {/* 3. Audit Trail & Provenance */}
      <AuditTrailTimeline events={[]} />

      {/* 4. Export Center */}
      <ExportCenterPanel
        project={project}
        requirements={requirements}
        vendors={vendors}
        proposals={proposals}
      />
    </div>
  );
};
