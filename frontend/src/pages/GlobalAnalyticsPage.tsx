import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  FileCheck2,
  Wallet,
  PieChart,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';
import { formatBudget } from '../services/rfqService';
import { useProcurement } from '../context/ProcurementContext';

export const GlobalAnalyticsPage: React.FC = () => {
  const { projects } = useProcurement();

  const weights = useScoringWeights();

  // Budgets in different currencies can't be added together, so keep one total per currency
  const budgetByCurrency: Record<string, number> = {};
  for (const p of projects) {
    if (p.budget) budgetByCurrency[p.currency] = (budgetByCurrency[p.currency] || 0) + p.budget;
  }
  const budgetText = Object.entries(budgetByCurrency)
    .map(([currency, amount]) => formatBudget(amount, currency))
    .join(' + ');
  const totalVendors = projects.reduce((acc, p) => acc + (p.vendorsCount || 0), 0);
  const totalProps = projects.reduce((acc, p) => acc + (p.proposalsCount || 0), 0);
  const awardedProjects = projects.filter((p) => String(p.status).toLowerCase() === 'awarded').length;

  const categoryEntries: { category: string; currency: string; budget: number }[] = [];
  for (const p of projects) {
    if (!p.budget) continue;
    const entry = categoryEntries.find((e) => e.category === p.category && e.currency === p.currency);
    if (entry) entry.budget += p.budget;
    else categoryEntries.push({ category: p.category, currency: p.currency, budget: p.budget });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Budgets, suppliers and scoring across all your projects."
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Analytics' }]}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Budget</span>
            <div className="h-8 w-8 rounded-lg bg-procura-50 text-procura-800 flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900 break-words">
            {budgetText || '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">Across {projects.length} projects</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Proposals Received</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalProps} of {totalVendors}
          </div>
          <div className="mt-1 text-xs text-slate-500">PDF proposals received from suppliers</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Orders Awarded</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{awardedProjects}</div>
          <div className="mt-1 text-xs text-slate-500">Supplier chosen and approved</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Suppliers</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalVendors}</div>
          <div className="mt-1 text-xs text-slate-500">Across all projects</div>
        </div>
      </div>

      {/* Evaluation Methodology & Dimension Weights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-procura-800" />
              <h3 className="text-sm font-semibold text-slate-900">How suppliers are scored</h3>
            </div>
            <span className="text-xs font-medium text-procura-700 bg-procura-50 px-2 py-0.5 rounded border border-procura-200">
              From Settings
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">1. Technical fit and delivery</span>
                <span className="font-bold text-procura-800">{percent(weights?.technical_weight)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-procura-400 rounded-full" style={{ width: `${weights?.technical_weight ?? 0}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Does the offer meet your specification, delivery time and uptime needs?
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">2. Price and payment terms</span>
                <span className="font-bold text-blue-800">{percent(weights?.commercial_weight)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-300 rounded-full" style={{ width: `${weights?.commercial_weight ?? 0}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Total price compared with your budget, and the payment terms.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">3. Risk</span>
                <span className="font-bold text-amber-800">{percent(weights?.risk_weight)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-300 rounded-full" style={{ width: `${weights?.risk_weight ?? 0}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Missed mandatory needs, large advances and unclear contract terms.
              </p>
            </div>
          </div>
        </div>

        {/* Spend by Category */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <PieChart className="h-5 w-5 text-procura-800" />
            <h3 className="text-sm font-semibold text-slate-900">Budget by category</h3>
          </div>

          {categoryEntries.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No budgets added yet.</div>
          ) : (
            <div className="space-y-3">
              {categoryEntries.map(({ category, currency, budget }) => {
                const pct = Math.round((budget / budgetByCurrency[currency]) * 100);
                return (
                  <div key={`${category}-${currency}`}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-800">{category}</span>
                      <span className="font-mono text-slate-500">{formatBudget(budget, currency)} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-procura-400 rounded-full" style={{ width: `${Math.max(5, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Rules */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Rules that are always followed</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-procura-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-procura-700" />
              <span>Mandatory needs must be met</span>
            </div>
            <p className="text-xs text-slate-500">
              A supplier who misses any requirement marked "Mandatory" is not ranked.
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-blue-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
              <span>At least {percent(weights?.min_coverage)} must be checked</span>
            </div>
            <p className="text-xs text-slate-500">
              If fewer of your requirements could be checked in a proposal, it is not ranked and the officer reviews it.
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center space-x-2 text-teal-900 font-semibold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-teal-700" />
              <span>The officer decides</span>
            </div>
            <p className="text-xs text-slate-500">
              Only the officer can choose a supplier. The reason is saved in the history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
