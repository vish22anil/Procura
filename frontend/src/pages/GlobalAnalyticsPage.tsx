import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  FileCheck2,
  DollarSign,
  PieChart,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useProcurement } from '../context/ProcurementContext';

export const GlobalAnalyticsPage: React.FC = () => {
  const { projects } = useProcurement();

  const totalBudget = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
  const totalReqs = projects.reduce((acc, p) => acc + (p.requirementsCount || 0), 0);
  const totalVendors = projects.reduce((acc, p) => acc + (p.vendorsCount || 0), 0);
  const totalProps = projects.reduce((acc, p) => acc + (p.proposalsCount || 0), 0);
  const awardedProjects = projects.filter((p) => String(p.status).toLowerCase() === 'awarded').length;

  // Category Spend Distribution
  const categoryMap: { [cat: string]: number } = {};
  for (const p of projects) {
    const cat = p.category || 'General Sourcing';
    categoryMap[cat] = (categoryMap[cat] || 0) + (p.budget || 0);
  }
  const categoryEntries = Object.entries(categoryMap);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement Intelligence & Spend Analytics"
        subtitle="Cross-project evaluation intelligence, weighted scoring distributions, and category spend aggregation."
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Analytics' }]}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pipeline Spend</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            ${(totalBudget || 0).toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500">Across {projects.length} active initiatives</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Evaluation Coverage</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalReqs > 0 ? `${Math.min(100, Math.round((totalProps / Math.max(1, totalVendors)) * 100))}%` : '100%'}
          </div>
          <div className="mt-1 text-xs text-slate-500">{totalProps} proposals for {totalReqs} requirements</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Award Finalizations</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{awardedProjects}</div>
          <div className="mt-1 text-xs text-slate-500">Formally approved contracts</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Suppliers</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalVendors}</div>
          <div className="mt-1 text-xs text-slate-500">Participating in evaluations</div>
        </div>
      </div>

      {/* Evaluation Methodology & Dimension Weights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-emerald-800" />
              <h3 className="text-sm font-semibold text-slate-900">Deterministic Scoring Weights</h3>
            </div>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Active Algorithm
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">1. Technical Specification & Delivery</span>
                <span className="font-bold text-emerald-800">45% Weight</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-700 rounded-full" style={{ width: '45%' }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Evaluation of functional criteria, implementation timeline covenants, and SLA performance.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">2. Commercial Terms & Total Pricing</span>
                <span className="font-bold text-blue-800">40% Weight</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: '40%' }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Total cost of ownership benchmarking against project budget ceiling and payment terms.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">3. Risk & Penalty Weight</span>
                <span className="font-bold text-amber-800">15% Weight</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '15%' }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Mandatory breach checks, liability limits, advance payments, and ungrounded statements.
              </p>
            </div>
          </div>
        </div>

        {/* Spend by Category */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <PieChart className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">Spend Allocation by Sourcing Category</h3>
          </div>

          {categoryEntries.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No project spend data available.</div>
          ) : (
            <div className="space-y-3">
              {categoryEntries.map(([cat, budget]) => {
                const pct = totalBudget > 0 ? Math.round((budget / totalBudget) * 100) : 0;
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-800">{cat}</span>
                      <span className="font-mono text-slate-500">${budget.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-800 rounded-full" style={{ width: `${Math.max(5, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Governance & Compliance Guardrails */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Procurement Governance Rules & Integrity Checks</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-emerald-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <span>Mandatory Breach Disqualification</span>
            </div>
            <p className="text-xs text-slate-500">
              Suppliers failing any requirement marked "Mandatory" are disqualified from final award ranking.
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-blue-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
              <span>40% Coverage Minimum Gate</span>
            </div>
            <p className="text-xs text-slate-500">
              Proposals with insufficient extracted specifications receive a low coverage penalty before scoring.
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-teal-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-teal-700" />
              <span>Human-in-the-Loop Sign-off</span>
            </div>
            <p className="text-xs text-slate-500">
              Every contract award requires formal officer authorization notes and emits immutable audit logs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
