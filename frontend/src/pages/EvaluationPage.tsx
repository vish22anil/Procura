import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  ListChecks,
  Building2,
  Cpu,
  Filter,
  Grid3X3,
  List,
  Clock,
  Shield,
  Play,
  RotateCw,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { ComparisonMatrixTable } from '../components/ComparisonMatrixTable';
import { RequirementDetailModal } from '../components/RequirementDetailModal';
import { DimensionEvaluationCards } from '../components/DimensionEvaluationCards';
import { DecisionCenterCard } from '../components/DecisionCenterCard';
import { useProcurement } from '../context/ProcurementContext';
import {
  Requirement,
  Vendor,
  MultiVendorComparisonMatrix,
  RiskFindingModel,
} from '../types';
import { evaluationApiService } from '../services/evaluationService';

export const EvaluationPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const allRequirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  // Live Evaluation State
  const [matrix, setMatrix] = useState<MultiVendorComparisonMatrix | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRunningEvaluation, setIsRunningEvaluation] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Filter & View States
  const [selectedImportance, setSelectedImportance] = useState<string>('all');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'matrix' | 'details'>('matrix');

  // Modal State
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [selectedVendorForModal, setSelectedVendorForModal] = useState<Vendor | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch Matrix
  const fetchEvaluationData = useCallback(async () => {
    if (!projectId) return;
    try {
      setIsLoading(true);
      setError(null);
      const data = await evaluationApiService.getComparisonMatrix(projectId);
      setMatrix(data);
    } catch (err: any) {
      console.warn('[Procura API] Evaluation load notice:', err.message || err);
      // If no evaluation exists yet, matrix remains null without crashing
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchEvaluationData();
  }, [fetchEvaluationData]);

  // Run Evaluation Engine Trigger
  const handleRunEvaluation = async () => {
    if (!projectId) return;
    try {
      setIsRunningEvaluation(true);
      setError(null);
      const data = await evaluationApiService.runEvaluation(projectId);
      setMatrix(data);
    } catch (err: any) {
      setError(err.message || 'Evaluation engine execution failed.');
    } finally {
      setIsRunningEvaluation(false);
    }
  };

  if (!project) return null;

  // Filter requirements by importance
  const filteredRequirements = allRequirements.filter((req) => {
    if (selectedImportance !== 'all' && req.importance.toLowerCase() !== selectedImportance.toLowerCase()) {
      return false;
    }
    return true;
  });

  // Filter vendors if single vendor selected
  const displayedVendors =
    selectedVendorId === 'all'
      ? vendors
      : vendors.filter((v) => v.id === selectedVendorId);

  const mandatoryCount = allRequirements.filter(
    (r) => r.importance === 'Mandatory'
  ).length;

  const evaluatedVendorsCount = matrix?.evaluated_vendors || 0;
  const eligibleVendorsCount = matrix?.ranking_eligible_vendors || 0;
  const avgCoverage = matrix && matrix.vendors?.length
    ? matrix.vendors.reduce((acc, v) => acc + (v.coverage_percentage || 0), 0) / matrix.vendors.length
    : 0;

  const handleOpenRequirementDetail = (
    req: Requirement,
    vendor?: Vendor
  ) => {
    setSelectedRequirement(req);
    setSelectedVendorForModal(vendor || null);
    setIsModalOpen(true);
  };

  // Collect all risk findings across evaluated vendors
  const allRisks: RiskFindingModel[] = matrix?.vendors
    ? matrix.vendors.flatMap((v) => v.risk_findings || [])
    : [];

  return (
    <div className="space-y-8">
      {/* 1. Evaluation Header & Trigger Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-base font-bold text-slate-900">Evaluation & Comparison Matrix</h2>
            <StatusBadge label={isLoading ? 'in_progress' : evaluatedVendorsCount > 0 ? 'completed' : 'not_started'} />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Deterministic multi-criteria scoring, grounded evidence matching, and risk analysis.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunEvaluation}
            disabled={isRunningEvaluation || proposals.length === 0}
            className={`inline-flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-bold shadow-xs transition-all cursor-pointer ${
              isRunningEvaluation || proposals.length === 0
                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                : 'bg-emerald-900 hover:bg-emerald-800 text-white'
            }`}
          >
            {isRunningEvaluation ? (
              <>
                <RotateCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                <span>Running Evaluation Engine...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400" />
                <span>{evaluatedVendorsCount > 0 ? 'Re-Run Evaluation Engine' : 'Run Evaluation Engine'}</span>
              </>
            )}
          </button>

          <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-500 font-mono bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {evaluatedVendorsCount > 0
                ? `Evaluated: ${evaluatedVendorsCount} Vendors`
                : 'Status: Awaiting Run'}
            </span>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleRunEvaluation}
            className="underline font-semibold hover:text-rose-950 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. Requirement Coverage Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Total Requirements"
          value={allRequirements.length}
          description="Criteria configured"
          icon={<ListChecks className="h-4 w-4" />}
        />

        <MetricCard
          label="Mandatory Criteria"
          value={mandatoryCount}
          description="Zero-tolerance benchmarks"
          icon={<Shield className="h-4 w-4" />}
        />

        <MetricCard
          label="Evaluated Vendors"
          value={`${evaluatedVendorsCount} / ${vendors.length}`}
          description="Proposals processed"
          icon={<Building2 className="h-4 w-4" />}
        />

        <MetricCard
          label="Eligible Vendors"
          value={eligibleVendorsCount}
          description="Satisfied mandatory criteria"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
        />

        <MetricCard
          label="Average Coverage"
          value={evaluatedVendorsCount > 0 ? `${avgCoverage.toFixed(0)}%` : '—'}
          description="Fact verification rate"
          icon={<Cpu className="h-4 w-4" />}
        />
      </div>

      {/* 3. Decision Center & Vendor Ranking */}
      <DecisionCenterCard matrix={matrix} projectId={project.id} />

      {/* 4. Dimension Evaluation Cards */}
      <DimensionEvaluationCards matrix={matrix} />

      {/* 5. Controls Bar: View Mode Switcher & Filter Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 w-fit">
            <button
              onClick={() => setViewMode('matrix')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5 text-emerald-800" />
              <span>Comparison Matrix</span>
            </button>
            <button
              onClick={() => setViewMode('details')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'details'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="h-3.5 w-3.5 text-emerald-800" />
              <span>Requirement Details</span>
            </button>
          </div>

          {/* Filters Group */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center space-x-1 text-slate-400 font-semibold text-[11px] uppercase pr-1">
              <Filter className="h-3.5 w-3.5" />
              <span>Filters:</span>
            </div>

            {/* Importance Filter */}
            <select
              value={selectedImportance}
              onChange={(e) => setSelectedImportance(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-600 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Requirements</option>
              <option value="mandatory">Mandatory Only</option>
              <option value="important">Important</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Vendor Filter */}
            <select
              value={selectedVendorId}
              onChange={(e) => setSelectedVendorId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-600 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Vendors ({vendors.length})</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 6. Comparison Matrix or Requirement Details View */}
      {viewMode === 'matrix' ? (
        <ComparisonMatrixTable
          requirements={filteredRequirements}
          vendors={displayedVendors}
          proposals={proposals}
          matrix={matrix}
          onSelectRequirement={handleOpenRequirementDetail}
        />
      ) : (
        /* Requirement Details List Mode */
        <div className="space-y-4">
          {filteredRequirements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
              <p className="text-xs text-slate-500">No requirements matching selected filter.</p>
            </div>
          ) : (
            filteredRequirements.map((req) => (
              <div
                key={req.id}
                onClick={() => handleOpenRequirementDetail(req)}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-bold text-slate-900">{req.name}</span>
                    <StatusBadge label={req.importance} size="sm" />
                  </div>
                  <span className="text-xs text-emerald-800 font-semibold hover:underline">
                    View Evidence & Vendors →
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {req.description || <span className="text-slate-400 italic">No description</span>}
                </p>

                <div className="flex items-center space-x-4 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span>Category: {req.category || 'General'}</span>
                  <span>•</span>
                  <span>{displayedVendors.length} Participating Vendors</span>
                  <span>•</span>
                  <span className="text-slate-600 font-medium">
                    Status: {evaluatedVendorsCount > 0 ? 'Evaluated' : 'Pending Run'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 7. Risk Findings Registry Overview (if any risks detected) */}
      {allRisks.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Deterministic Procurement Risks Identified ({allRisks.length})
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Grounded in Contract Terms & Fact Constraints
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allRisks.map((risk, index) => {
              const vendor = vendors.find((v) => v.id === risk.vendor_id);
              const isCritical = risk.severity === 'critical';
              const isHigh = risk.severity === 'high';

              return (
                <div
                  key={index}
                  className={`rounded-xl p-4 border space-y-2 ${
                    isCritical
                      ? 'border-rose-300 bg-rose-50/50'
                      : isHigh
                      ? 'border-amber-300 bg-amber-50/50'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        isCritical
                          ? 'bg-rose-100 text-rose-900 border-rose-300'
                          : isHigh
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-slate-100 text-slate-800 border-slate-200'
                      }`}>
                        {risk.severity}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {vendor ? vendor.name : 'Vendor'}: {risk.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{risk.rule_id}</span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {risk.description}
                  </p>

                  {risk.evidence_reference?.page_number && (
                    <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-200/50">
                      Cited Page: {risk.evidence_reference.page_number}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Requirement Detail & Multi-Vendor Evidence Modal */}
      <RequirementDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        requirement={selectedRequirement}
        vendors={displayedVendors}
        proposals={proposals}
        matrix={matrix}
        selectedVendorId={selectedVendorForModal?.id}
        projectId={project.id}
      />
    </div>
  );
};
