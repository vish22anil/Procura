import React from 'react';
import { DollarSign, Cpu, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { MultiVendorComparisonMatrix } from '../types';

interface DimensionEvaluationCardsProps {
  matrix?: MultiVendorComparisonMatrix | null;
}

export const DimensionEvaluationCards: React.FC<DimensionEvaluationCardsProps> = ({ matrix }) => {
  const evaluatedVendors = matrix?.vendors || [];
  const count = evaluatedVendors.length;

  const avgCommercial = count > 0
    ? evaluatedVendors.reduce((acc, v) => acc + (v.commercial_score || 0), 0) / count
    : 0;

  const avgTechnical = count > 0
    ? evaluatedVendors.reduce((acc, v) => acc + (v.technical_score || 0), 0) / count
    : 0;

  const avgRisk = count > 0
    ? evaluatedVendors.reduce((acc, v) => acc + (v.risk_score || 0), 0) / count
    : 0;

  const dimensions = [
    {
      id: 'commercial',
      title: 'Commercial Evaluation',
      icon: DollarSign,
      iconColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      description: 'Pricing model, total cost of ownership (TCO), payment terms, and volume discounting.',
      score: avgCommercial,
      status: count > 0 ? `${avgCommercial.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['Line-Item Unit Rates', 'Payment Milestones', 'Hidden Fee Penalties'],
    },
    {
      id: 'technical',
      title: 'Technical Evaluation',
      icon: Cpu,
      iconColor: 'text-blue-700 bg-blue-50 border-blue-200',
      description: 'Specification compliance, architecture compatibility, SLA commitments, and uptime guarantees.',
      score: avgTechnical,
      status: count > 0 ? `${avgTechnical.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['99.9% SLA Fit', 'API & Security Spec', 'Implementation Timeline'],
    },
    {
      id: 'risk',
      title: 'Risk Evaluation',
      icon: ShieldAlert,
      iconColor: 'text-amber-700 bg-amber-50 border-amber-200',
      description: 'Contractual liabilities, indemnity caps, data privacy covenants, and vendor solvency baselines.',
      score: avgRisk,
      status: count > 0 ? `${avgRisk.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['Mandatory Breaches', 'Liability Cap Deviations', 'Advance Payment > 50%'],
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Evaluation Dimensions Breakdown
        </h3>
        <span className="text-[11px] font-medium text-slate-400 font-mono">
          {count > 0 ? `${count} Evaluated Vendors Baseline` : 'Deterministic Multi-Criteria Engine'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {dimensions.map((dim) => {
          const Icon = dim.icon;
          return (
            <div
              key={dim.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg border ${dim.iconColor}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className={`inline-flex items-center text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                    dim.isEvaluated
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-mono'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {dim.isEvaluated ? (
                      <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                    ) : (
                      <Clock className="h-3 w-3 mr-1 text-slate-400" />
                    )}
                    {dim.status}
                  </span>
                </div>

                <h4 className="mt-3 text-sm font-bold text-slate-900">{dim.title}</h4>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {dim.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                    Evaluated Criteria:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dim.criteria.map((c, i) => (
                      <span
                        key={i}
                        className="text-[10px] text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-mono flex items-center justify-between">
                <span>Weight: {dim.id === 'technical' ? '45%' : dim.id === 'commercial' ? '40%' : '15%'}</span>
                {dim.isEvaluated && (
                  <span className="font-bold text-slate-800">Avg: {dim.score.toFixed(1)} / 100</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
