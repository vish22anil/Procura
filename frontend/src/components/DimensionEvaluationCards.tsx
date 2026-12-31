import React from 'react';
import { Wallet, Cpu, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { VendorEvaluationModel } from '../types';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';

interface DimensionEvaluationCardsProps {
  vendors: VendorEvaluationModel[];
}

export const DimensionEvaluationCards: React.FC<DimensionEvaluationCardsProps> = ({ vendors: evaluatedVendors }) => {
  const weights = useScoringWeights();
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
      weight: weights?.commercial_weight,
      title: 'Commercial Evaluation',
      icon: Wallet,
      iconColor: 'text-procura-700 bg-procura-50 border-procura-200',
      description: 'Total price against your budget, and the payment terms.',
      score: avgCommercial,
      status: count > 0 ? `${avgCommercial.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['Total price', 'Payment terms'],
    },
    {
      id: 'technical',
      weight: weights?.technical_weight,
      title: 'Technical Evaluation',
      icon: Cpu,
      iconColor: 'text-blue-700 bg-blue-50 border-blue-200',
      description: 'How well the offer meets your specification, delivery time and uptime needs.',
      score: avgTechnical,
      status: count > 0 ? `${avgTechnical.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['Machine uptime', 'Certifications', 'Delivery time'],
    },
    {
      id: 'risk',
      weight: weights?.risk_weight,
      title: 'Risk Evaluation',
      icon: ShieldAlert,
      iconColor: 'text-amber-700 bg-amber-50 border-amber-200',
      description: 'Missed mandatory needs, large advances and unclear contract terms.',
      score: avgRisk,
      status: count > 0 ? `${avgRisk.toFixed(1)} / 100` : 'Pending analysis',
      isEvaluated: count > 0,
      criteria: ['Mandatory needs missed', 'Contract terms', 'Large advance payment'],
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Scores by area
        </h3>
        <span className="text-[11px] font-medium text-slate-400 font-mono">
          {count > 0 ? `${count} suppliers scored` : 'Not scored yet'}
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
                      ? 'bg-procura-50 text-procura-800 border-procura-200 font-mono'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {dim.isEvaluated ? (
                      <CheckCircle2 className="h-3 w-3 mr-1 text-procura-600" />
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
                <span>Weight: {percent(dim.weight)}</span>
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
