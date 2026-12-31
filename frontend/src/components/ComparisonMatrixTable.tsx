import React from 'react';
import { Building2, ListChecks, Eye } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';
import { Requirement, Vendor, Proposal, MultiVendorComparisonMatrix, RequirementMatchResult } from '../types';

interface ComparisonMatrixTableProps {
  requirements: Requirement[];
  vendors: Vendor[];
  proposals: Proposal[];
  matrix?: MultiVendorComparisonMatrix | null;
  onSelectRequirement: (requirement: Requirement, vendor?: Vendor, match?: RequirementMatchResult) => void;
}

export const ComparisonMatrixTable: React.FC<ComparisonMatrixTableProps> = ({
  requirements,
  vendors,
  proposals,
  matrix,
  onSelectRequirement,
}) => {
  const weights = useScoringWeights();
  if (requirements.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <ListChecks className="mx-auto h-10 w-10 text-slate-400 mb-3" />
        <h4 className="text-sm font-bold text-slate-800">No Requirements Defined</h4>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
          Add evaluation criteria in the Requirements tab to build the comparison table.
        </p>
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <Building2 className="mx-auto h-10 w-10 text-slate-400 mb-3" />
        <h4 className="text-sm font-bold text-slate-800">No Suppliers Yet</h4>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
          Register participating vendors in the Vendors tab to compare proposals against requirements.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Header */}
          <thead className="bg-slate-50/90 text-slate-700 border-b border-slate-200 uppercase tracking-wider text-[11px] font-semibold">
            <tr>
              {/* Requirement Column (Sticky Left) */}
              <th
                scope="col"
                className="py-3.5 px-6 min-w-[280px] max-w-xs sticky left-0 bg-slate-50 border-r border-slate-200 z-10"
              >
                Requirement & Category
              </th>

              {/* Importance Column */}
              <th scope="col" className="py-3.5 px-4 min-w-[120px] text-center border-r border-slate-200">
                Importance
              </th>

              {/* Dynamic Vendor Columns */}
              {vendors.map((vendor) => {
                const vendorProposal = proposals.find((p) => p.vendorId === vendor.id);
                const vendorEval = matrix?.vendors?.find((v) => v.vendor_id === vendor.id);

                return (
                  <th
                    key={vendor.id}
                    scope="col"
                    className="py-3.5 px-6 min-w-[240px] max-w-[280px] border-r border-slate-200 last:border-r-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="h-6 w-6 rounded-md bg-procura-100 text-procura-900 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                          {vendor.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="truncate font-bold text-slate-900 normal-case text-xs">
                          {vendor.name}
                        </div>
                      </div>

                      {vendorEval?.rank && (
                        <span className="inline-flex items-center text-[10px] font-mono font-bold text-procura-800 bg-procura-50 px-1.5 py-0.5 rounded border border-procura-200">
                          #{vendorEval.rank}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[10px] font-normal normal-case text-slate-500">
                      <span>{vendorProposal ? vendorProposal.fileName : 'No proposal'}</span>
                      {vendorEval ? (
                        <span className="font-semibold text-procura-900">
                          Score: {vendorEval.overall_score.toFixed(1)}
                        </span>
                      ) : (
                        <span className="italic text-slate-400">Awaiting Run</span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 text-slate-600">
            {requirements.map((req) => (
              <tr
                key={req.id}
                className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
              >
                {/* Requirement & Category (Sticky Left) */}
                <td
                  onClick={() => onSelectRequirement(req)}
                  className="py-4 px-6 sticky left-0 bg-white group-hover:bg-slate-50/70 border-r border-slate-200 z-10"
                >
                  <div className="font-semibold text-slate-900 group-hover:text-procura-900 transition-colors flex items-center justify-between">
                    <span>{req.name}</span>
                    <Eye className="h-3.5 w-3.5 text-slate-300 group-hover:text-procura-700 opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {req.category || 'General Specification'}
                  </div>
                </td>

                {/* Importance */}
                <td
                  onClick={() => onSelectRequirement(req)}
                  className="py-4 px-4 text-center border-r border-slate-200"
                >
                  <StatusBadge label={req.importance} size="sm" />
                </td>

                {/* Dynamic Vendor Match Cells */}
                {vendors.map((vendor) => {
                  const vendorEval = matrix?.vendors?.find((v) => v.vendor_id === vendor.id);
                  const match = vendorEval?.requirement_matches?.find((m) => m.requirement_id === req.id);

                  return (
                    <td
                      key={vendor.id}
                      onClick={() => onSelectRequirement(req, vendor, match)}
                      className="py-3.5 px-5 border-r border-slate-200 last:border-r-0 hover:bg-procura-50/40 transition-colors"
                    >
                      {match ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <StatusBadge label={match.status} size="sm" />
                            {match.evidence_reference?.page_number && (
                              <span className="text-[10px] font-mono text-slate-400 hover:text-procura-800">
                                p.{match.evidence_reference.page_number}
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] font-medium text-slate-800 line-clamp-2">
                            {match.extracted_value ? (
                              <span className={
                                match.status === 'meets' ? 'text-procura-700 font-semibold' :
                                match.status === 'partially_meets' ? 'text-amber-700 font-semibold' :
                                match.status === 'does_not_meet' ? 'text-rose-700 font-semibold' :
                                'text-slate-500 italic'
                              }>
                                {match.extracted_value}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Not extracted</span>
                            )}
                          </div>

                          <p className="text-[10px] text-slate-500 line-clamp-1 leading-snug">
                            {match.reason}
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col space-y-1">
                          <div className="inline-flex">
                            <StatusBadge label="not_evaluated" size="sm" />
                          </div>
                          <span className="text-[10px] text-slate-400 italic">
                            Pending evaluation
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          {/* Footer Summary Row (Overall Dimension Breakdown & Eligibility) */}
          {matrix && matrix.evaluated_vendors > 0 && (
            <tfoot className="bg-slate-50 border-t-2 border-slate-200 text-slate-700 font-semibold text-xs">
              <tr>
                <td colSpan={2} className="py-4 px-6 sticky left-0 bg-slate-50 border-r border-slate-200 z-10">
                  <div className="text-xs font-bold text-slate-900">Overall score</div>
                  <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                    Commercial ({percent(weights?.commercial_weight)}), Technical ({percent(weights?.technical_weight)}), Risk ({percent(weights?.risk_weight)})
                  </div>
                </td>

                {vendors.map((vendor) => {
                  const vendorEval = matrix.vendors?.find((v) => v.vendor_id === vendor.id);

                  if (!vendorEval) {
                    return (
                      <td key={vendor.id} className="py-4 px-6 border-r border-slate-200 last:border-r-0 text-slate-400 italic text-[11px]">
                        Not evaluated
                      </td>
                    );
                  }

                  return (
                    <td key={vendor.id} className="py-4 px-6 border-r border-slate-200 last:border-r-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-950 font-mono">
                          {vendorEval.overall_score.toFixed(1)} / 100
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          vendorEval.ranking_eligible
                            ? 'bg-procura-50 text-procura-800 border-procura-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}>
                          {vendorEval.ranking_eligible ? 'Eligible' : 'Disqualified'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-slate-500">
                        <div>Comm: {vendorEval.commercial_score.toFixed(0)}</div>
                        <div>Tech: {vendorEval.technical_score.toFixed(0)}</div>
                        <div>Risk: {vendorEval.risk_score.toFixed(0)}</div>
                      </div>

                      <div className="text-[10px] text-slate-500 font-normal">
                        Coverage: <span className="font-semibold text-slate-800">{vendorEval.coverage_percentage.toFixed(0)}%</span>
                        {vendorEval.mandatory_failures > 0 && (
                          <span className="text-rose-600 font-semibold ml-1.5">
                            ({vendorEval.mandatory_failures} Mandatory Failure)
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
