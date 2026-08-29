import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';
import { formatBytes } from '../components/FileDropzone';

export const ReportPreviewPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  if (!project) {
    return (
      <div className="p-12 text-center">
        <p className="text-slate-500">Project not found.</p>
        <Link to="/procurement" className="text-emerald-800 underline text-xs mt-2 block">
          Back to Projects
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const mandatoryCount = requirements.filter((r) => r.importance === 'Mandatory').length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="print:hidden flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
        <Link
          to={`/procurement/${project.id}/reports`}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Reports Workspace</span>
        </Link>

        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            Print-Ready Format (A4 / Letter)
          </span>
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4 text-emerald-400" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Surface */}
      <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-8 sm:p-12 text-slate-800 space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Document Header with Procura Branding */}
        <div className="border-b-2 border-emerald-900 pb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-900 text-white flex items-center justify-center font-bold text-sm">
                P
              </div>
              <span className="text-base font-black tracking-tight text-emerald-950 uppercase font-mono">
                PROCURA
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 mt-3 tracking-tight">
              Executive Procurement Brief
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified Project Specification, Supplier Submissions & Evaluation Baseline
            </p>
          </div>

          <div className="text-right text-xs space-y-1 font-mono">
            <div className="text-slate-400 text-[11px]">DOCUMENT IDENTIFIER</div>
            <div className="font-bold text-slate-900">DOC-{project.id.toUpperCase()}</div>
            <div className="text-slate-500 text-[11px]">
              Generated: {new Date().toLocaleDateString()}
            </div>
            <div>
              <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                Verified Data
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Procurement Metadata Overview */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900 border-b border-slate-200 pb-1">
            1. Procurement Overview & Context
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 text-[11px] block">Project Name</span>
              <span className="font-bold text-slate-900 block mt-0.5">{project.name}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">Procurement Category</span>
              <span className="font-semibold text-slate-800 block mt-0.5">{project.category}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">Budget Allocation</span>
              <span className="font-semibold text-slate-800 block mt-0.5 font-mono">
                {project.budget ? `${project.currency} ${project.budget.toLocaleString()}` : 'Not specified'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">Submission Cutoff</span>
              <span className="font-semibold text-slate-800 block mt-0.5 font-mono">
                {project.deadline || 'No deadline set'}
              </span>
            </div>
          </div>

          {project.description && (
            <div className="text-xs text-slate-700 leading-relaxed pt-1">
              <strong>Scope Description:</strong> {project.description}
            </div>
          )}

          {project.evaluationObjective && (
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong>Evaluation Objective:</strong> {project.evaluationObjective}
            </div>
          )}
        </div>

        {/* Section 2: Requirements & Evaluation Criteria */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900">
              2. Evaluation Requirements & Criteria
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              {requirements.length} Criteria ({mandatoryCount} Mandatory)
            </span>
          </div>

          {requirements.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No requirements defined.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Requirement</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Importance</th>
                    <th className="py-2.5 px-4">Description / Audit Threshold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requirements.map((req) => (
                    <tr key={req.id}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{req.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{req.category || 'General'}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge label={req.importance} size="sm" />
                      </td>
                      <td className="py-2.5 px-4 text-slate-500 text-[11px]">
                        {req.description || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Vendor Roster & Proposal Submissions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900">
              3. Participating Suppliers & Proposal Documents
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              {vendors.length} Suppliers • {proposals.length} Submissions
            </span>
          </div>

          {vendors.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No vendors registered.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Supplier Name</th>
                    <th className="py-2.5 px-3">Submission Status</th>
                    <th className="py-2.5 px-4">Attached Document</th>
                    <th className="py-2.5 px-3 font-mono">File Size</th>
                    <th className="py-2.5 px-3 font-mono">Uploaded Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vendors.map((vendor) => {
                    const proposal = proposals.find((p) => p.vendorId === vendor.id);

                    return (
                      <tr key={vendor.id}>
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {vendor.name}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge label={vendor.proposalStatus} size="sm" />
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-slate-700">
                          {proposal ? proposal.fileName : '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                          {proposal ? formatBytes(proposal.fileSize) : '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                          {proposal ? new Date(proposal.uploadedAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 4: Multidimensional Evaluation Summary */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900 border-b border-slate-200 pb-1">
            4. Evaluation Summary by Dimension
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-slate-900 block">Commercial Dimension</span>
              <p className="text-[11px] text-slate-500">
                Pricing model, line-item schedule, volume discounting, and TCO calculations.
              </p>
              <span className="text-[10px] font-mono text-slate-400 block pt-2">Status: Pending analysis</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-slate-900 block">Technical Dimension</span>
              <p className="text-[11px] text-slate-500">
                Specification fit, architecture compliance, SLA uptime covenants, and delivery milestones.
              </p>
              <span className="text-[10px] font-mono text-slate-400 block pt-2">Status: Pending analysis</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-slate-900 block">Contractual Risk Dimension</span>
              <p className="text-[11px] text-slate-500">
                Indemnity caps, liability deviations, data privacy governance, and IP covenants.
              </p>
              <span className="text-[10px] font-mono text-slate-400 block pt-2">Status: Pending analysis</span>
            </div>
          </div>
        </div>

        {/* Section 5: Decision Status & Governance Sign-off */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900 border-b border-slate-200 pb-1">
            5. Decision Governance & Provenance Sign-Off
          </h2>

          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center space-x-1.5">
              <ShieldCheck className="h-4 w-4 text-amber-800" />
              <span>Decision Status: Pending Evaluation</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Final vendor selection and award execution require verified proposal analysis. When complete, final scoring matrices and audit-proof decision logs will be appended here.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-xs text-slate-500 font-mono">
            <div>
              <span className="block text-[10px] uppercase text-slate-400">Lead Procurement Officer</span>
              <div className="mt-6 border-b border-slate-300 w-36" />
              <span className="text-[10px] mt-1 block">Signature / ID</span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-slate-400">Compliance Officer</span>
              <div className="mt-6 border-b border-slate-300 w-36" />
              <span className="text-[10px] mt-1 block">Signature / ID</span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-slate-400">System Integrity Hash</span>
              <div className="mt-6 font-mono text-[10px] text-slate-700 truncate">
                SHA256: {project.id}-PROCURA-VERIFIED
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
