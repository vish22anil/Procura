import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Trophy, AlertTriangle, XCircle, ShieldAlert, Cpu } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { ExecutiveSummaryReportCard } from '../components/ExecutiveSummaryReportCard';
import { DimensionEvaluationCards } from '../components/DimensionEvaluationCards';
import { AuditTrailTimeline } from '../components/AuditTrailTimeline';
import { ExportCenterPanel } from '../components/ExportCenterPanel';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';
import { useProcurement } from '../context/ProcurementContext';
import { ExecutiveReportSummary, AuditEvent } from '../types';
import { reportApiService } from '../services/reportService';

export const ReportsPage: React.FC = () => {
  const weights = useScoringWeights();
  const { projectId } = useParams<{ projectId: string }>();
  const {
    getProject,
    getRequirements,
    getVendors,
    getProposals,
  } = useProcurement();

  const [reportSummary, setReportSummary] = useState<ExecutiveReportSummary | null>(null);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFinalizing, setIsFinalizing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const project = projectId ? getProject(projectId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  const loadReportData = useCallback(async () => {
    if (!projectId) return;
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const [summary, events] = await Promise.all([
        reportApiService.getExecutiveReportSummary(projectId),
        reportApiService.getAuditEvents(projectId),
      ]);
      setReportSummary(summary);
      setAuditEvents(events);
    } catch (err: any) {
      console.warn('[Report Summary Load Notice]', err);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadReportData();
  }, [loadReportData]);

  const handleFinalizeDecision = async (selectedVendorId: string, comment: string) => {
    if (!projectId) return;
    try {
      setIsFinalizing(true);
      setErrorMessage(null);
      await reportApiService.finalizeDecision(projectId, selectedVendorId, comment);
      await loadReportData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to record award decision.');
    } finally {
      setIsFinalizing(false);
    }
  };

  if (!project) return null;

  const evaluatedVendors = reportSummary?.vendors || [];

  return (
    <div className="space-y-8">
      {/* Header and Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-base font-bold text-slate-900">Reports & Export</h2>
            <StatusBadge label={isLoading ? 'in_progress' : (reportSummary?.decision ? 'completed' : 'ready')} />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Create reports for your decision and download the full history of actions.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
          <FileText className="h-3.5 w-3.5 text-slate-400" />
          <span>Uses the latest saved data</span>
        </div>
      </div>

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

      {/* 1. Executive Summary Preview & Award Finalization */}
      <ExecutiveSummaryReportCard
        project={project}
        requirements={requirements}
        vendors={vendors}
        proposals={proposals}
        reportSummary={reportSummary}
        onFinalizeDecision={handleFinalizeDecision}
        isFinalizing={isFinalizing}
      />

      {/* 2. Vendor Ranking Justification Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-lg bg-procura-50 text-procura-800 flex items-center justify-center border border-procura-200/60">
              <Trophy className="h-4 w-4 text-procura-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Supplier ranking and reasons</h3>
              <p className="text-xs text-slate-500">
                Scores, eligibility and risks for each supplier
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono text-procura-800 bg-procura-50 border border-procura-200 px-2.5 py-1 rounded-md font-semibold">
            {evaluatedVendors.length > 0 ? `${evaluatedVendors.length} Evaluated Suppliers` : 'Pending Evaluation'}
          </span>
        </div>

        {evaluatedVendors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-2">
            <Cpu className="mx-auto h-8 w-8 text-slate-400 mb-1" />
            <h4 className="text-sm font-bold text-slate-800">Pending Evaluation</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Run the multi-vendor evaluation engine from the Evaluation tab to generate evidence-backed vendor rankings.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {evaluatedVendors.map((v, index: number) => {
              const rank = v.rank;
              const isEligible = v.ranking_eligible;

              return (
                <div
                  key={v.vendor_id || index}
                  className={`rounded-xl border p-4 space-y-3 transition-all ${
                    isEligible
                      ? 'border-slate-200 bg-slate-50/40 hover:border-procura-300'
                      : 'border-red-200 bg-red-50/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                    <div className="flex items-center space-x-3">
                      <span className={`h-7 w-7 rounded-lg flex items-center justify-center font-black text-xs ${
                        rank === 1
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {rank ? `#${rank}` : '—'}
                      </span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">
                            {v.vendor_name}
                          </span>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                            isEligible
                              ? 'bg-procura-50 text-procura-800 border-procura-200'
                              : 'bg-red-50 text-red-800 border-red-200'
                          }`}>
                            {isEligible ? 'Eligible' : 'Not Eligible'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-xs font-mono">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Overall Score</span>
                        <span className="font-bold text-procura-950 text-sm">
                          {v.overall_score !== undefined ? `${Math.round(v.overall_score)}/100` : '—'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Coverage</span>
                        <span className="font-bold text-slate-800">
                          {v.coverage_percentage !== undefined ? `${Math.round(v.coverage_percentage)}%` : '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dimension Scores */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                    <div className="rounded-lg bg-white p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">Technical ({percent(weights?.technical_weight)})</span>
                      <span className="font-bold text-slate-800">
                        {v.technical_score !== undefined ? `${Math.round(v.technical_score)}/100` : '—'}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">Commercial ({percent(weights?.commercial_weight)})</span>
                      <span className="font-bold text-slate-800">
                        {v.commercial_score !== undefined ? `${Math.round(v.commercial_score)}/100` : '—'}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">Risk ({percent(weights?.risk_weight)})</span>
                      <span className="font-bold text-slate-800">
                        {v.risk_score !== undefined ? `${Math.round(v.risk_score)}/100` : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Justification / Findings */}
                  <div className="space-y-1.5 text-xs">
                    {v.mandatory_failures > 0 && (
                      <div className="rounded bg-red-50 border border-red-200 p-2 text-red-900 flex items-start space-x-2 text-[11px]">
                        <XCircle className="h-3.5 w-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Mandatory requirements missed:</strong> {v.mandatory_failures}
                        </div>
                      </div>
                    )}

                    {v.risk_findings && v.risk_findings.length > 0 && (
                      <div className="rounded bg-amber-50 border border-amber-200 p-2 text-amber-900 flex items-start space-x-2 text-[11px]">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-700 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Identified Risks ({v.risk_findings.length}):</strong>{' '}
                          {v.risk_findings.map((rf) => rf.title || rf.description).join('; ')}
                        </div>
                      </div>
                    )}

                    {v.decision_recommendation && (
                      <p className="text-slate-600 text-[11px] bg-white p-2 rounded border border-slate-200 leading-relaxed">
                        <strong>Result:</strong> {v.decision_recommendation.replace(/_/g, ' ')}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Dimension Evaluation Cards */}
      <DimensionEvaluationCards vendors={evaluatedVendors} />

      {/* 4. Audit Trail & Provenance */}
      <AuditTrailTimeline events={auditEvents} />

      {/* 5. Export Center */}
      <ExportCenterPanel
        project={project}
        requirements={requirements}
        vendors={vendors}
        proposals={proposals}
      />
    </div>
  );
};
