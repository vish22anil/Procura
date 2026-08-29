import React from 'react';
import { Building2, ListChecks, Eye } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { Requirement, Vendor, Proposal } from '../types';

interface ComparisonMatrixTableProps {
  requirements: Requirement[];
  vendors: Vendor[];
  proposals: Proposal[];
  onSelectRequirement: (requirement: Requirement) => void;
}

export const ComparisonMatrixTable: React.FC<ComparisonMatrixTableProps> = ({
  requirements,
  vendors,
  proposals,
  onSelectRequirement,
}) => {
  if (requirements.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <ListChecks className="mx-auto h-10 w-10 text-slate-400 mb-3" />
        <h4 className="text-sm font-bold text-slate-800">No Requirements Defined</h4>
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
          Add evaluation criteria in the Requirements tab to construct the comparison matrix.
        </p>
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <Building2 className="mx-auto h-10 w-10 text-slate-400 mb-3" />
        <h4 className="text-sm font-bold text-slate-800">No Participating Vendors</h4>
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

                return (
                  <th
                    key={vendor.id}
                    scope="col"
                    className="py-3.5 px-6 min-w-[220px] max-w-[260px] border-r border-slate-200 last:border-r-0"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="h-6 w-6 rounded-md bg-emerald-100 text-emerald-900 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                        {vendor.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate font-bold text-slate-900 normal-case text-xs">
                        {vendor.name}
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center space-x-1.5 normal-case font-normal text-[10px]">
                      <StatusBadge
                        label={vendorProposal ? vendorProposal.processingStatus : 'no_proposal'}
                        size="sm"
                      />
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
                onClick={() => onSelectRequirement(req)}
                className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
              >
                {/* Requirement & Category (Sticky Left) */}
                <td className="py-4 px-6 sticky left-0 bg-white group-hover:bg-slate-50/70 border-r border-slate-200 z-10">
                  <div className="font-semibold text-slate-900 group-hover:text-emerald-900 transition-colors flex items-center justify-between">
                    <span>{req.name}</span>
                    <Eye className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {req.category || 'General Specification'}
                  </div>
                </td>

                {/* Importance */}
                <td className="py-4 px-4 text-center border-r border-slate-200">
                  <StatusBadge label={req.importance} size="sm" />
                </td>

                {/* Dynamic Vendor Match Cells */}
                {vendors.map((vendor) => (
                  <td
                    key={vendor.id}
                    className="py-4 px-6 border-r border-slate-200 last:border-r-0"
                  >
                    <div className="flex flex-col space-y-1">
                      <div className="inline-flex">
                        <StatusBadge label="not_evaluated" size="sm" />
                      </div>
                      <span className="text-[10px] text-slate-400 italic">
                        Pending OCR analysis
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
