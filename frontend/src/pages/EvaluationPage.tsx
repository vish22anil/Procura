import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ListChecks,
  Building2,
  FileSpreadsheet,
  Cpu,
  Filter,
  Grid3X3,
  List,
  Clock,
  Shield,
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { ComparisonMatrixTable } from '../components/ComparisonMatrixTable';
import { RequirementDetailModal } from '../components/RequirementDetailModal';
import { DimensionEvaluationCards } from '../components/DimensionEvaluationCards';
import { DecisionCenterCard } from '../components/DecisionCenterCard';
import { useProcurement } from '../context/ProcurementContext';
import { Requirement } from '../types';

export const EvaluationPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const allRequirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  // Filter & View States
  const [selectedImportance, setSelectedImportance] = useState<string>('all');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('all');
  const [selectedMatchStatus, setSelectedMatchStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'matrix' | 'details'>('matrix');

  // Modal State
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const handleOpenRequirementDetail = (req: Requirement) => {
    setSelectedRequirement(req);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* 1. Evaluation Header & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-base font-bold text-slate-900">Evaluation</h2>
            <StatusBadge label="not_started" />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare vendor proposals against the requirements defined for this procurement.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>Evaluation Status: Not Started</span>
        </div>
      </div>

      {/* 2. Requirement Coverage Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Total Requirements"
          value={allRequirements.length}
          description="Defined criteria in scope"
          icon={<ListChecks className="h-4 w-4" />}
        />

        <MetricCard
          label="Mandatory Criteria"
          value={mandatoryCount}
          description="Zero-tolerance compliance"
          icon={<Shield className="h-4 w-4" />}
        />

        <MetricCard
          label="Participating Vendors"
          value={vendors.length}
          description="Registered suppliers"
          icon={<Building2 className="h-4 w-4" />}
        />

        <MetricCard
          label="Proposals Ingested"
          value={proposals.length}
          description="Uploaded PDF submissions"
          icon={<FileSpreadsheet className="h-4 w-4" />}
        />

        <MetricCard
          label="Evaluation Status"
          value="Not Started"
          description="Awaiting OCR & analysis"
          icon={<Cpu className="h-4 w-4" />}
          isPlaceholder={true}
        />
      </div>

      {/* 3. Controls Bar: View Mode Switcher & Filter Controls */}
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

            {/* Match Status Filter */}
            <select
              value={selectedMatchStatus}
              onChange={(e) => setSelectedMatchStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-600 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="meets">Meets</option>
              <option value="partially_meets">Partially Meets</option>
              <option value="does_not_meet">Does Not Meet</option>
              <option value="not_evaluated">Not Evaluated</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Comparison Matrix or Requirement Details View */}
      {viewMode === 'matrix' ? (
        <ComparisonMatrixTable
          requirements={filteredRequirements}
          vendors={displayedVendors}
          proposals={proposals}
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
                  <span className="text-slate-500 font-medium">Status: Not Evaluated</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. Commercial, Technical, Risk Dimension Summaries */}
      <DimensionEvaluationCards />

      {/* 6. Decision Center Card */}
      <DecisionCenterCard />

      {/* Requirement Detail Modal */}
      <RequirementDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        requirement={selectedRequirement}
        vendors={vendors}
        proposals={proposals}
      />
    </div>
  );
};
