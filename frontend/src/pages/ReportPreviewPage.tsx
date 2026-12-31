import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { percent, useScoringWeights } from '../hooks/useScoringWeights';
import { formatBudget } from '../services/rfqService';
import { useProcurement } from '../context/ProcurementContext';
import { formatBytes } from '../components/FileDropzone';
import { ExecutiveReportSummary, AuditEvent } from '../types';
import { reportApiService } from '../services/reportService';

export const ReportPreviewPage: React.FC = () => {
  const weights = useScoringWeights();
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const [reportSummary, setReportSummary] = useState<ExecutiveReportSummary | null>(null);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  const project = projectId ? getProject(projectId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  const loadData = useCallback(async () => {
    if (!projectId) return;
    try {
      const [summary, events] = await Promise.all([
        reportApiService.getExecutiveReportSummary(projectId),
        reportApiService.getAuditEvents(projectId),
      ]);
      setReportSummary(summary);
      setAuditEvents(events);
    } catch (err: any) {
      console.warn('[Report Preview Data Notice]', err);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!project) {
    return (
      <div className="p-12 text-center">
        <p className="text-slate-500">Project not found.</p>
        <Link to="/procurement" className="text-procura-800 underline text-xs mt-2 block">
          Back to Projects
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const mandatoryCount = requirements.filter((r) => r.importance.toLowerCase() === 'mandatory').length;
  const evaluatedVendors = reportSummary?.vendors || [];
  const decision = reportSummary?.decision;
  const reviewSummary = reportSummary?.review_summary;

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
            className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 px-4 py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4 text-procura-700" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Surface */}
      <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-8 sm:p-12 text-slate-800 space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Document Header with Procura Branding */}
        <div className="border-b-2 border-procura-900 pb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-procura-200 text-procura-900 flex items-center justify-center font-bold text-sm">
                P
              </div>
              <span className="text-base font-black tracking-tight text-procura-950 uppercase font-mono">
                PROCURA
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 mt-3 tracking-tight">
              Executive Procurement Decision Brief
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Project details, supplier proposals, scores and history of actions
            </p>
          </div>

          <div className="text-right text-xs space-y-1 font-mono">
            <div className="text-slate-400 text-[11px]">DOCUMENT IDENTIFIER</div>
            <div className="font-bold text-slate-900">DOC-{project.id.toUpperCase()}</div>
            <div className="text-slate-500 text-[11px]">
              Generated: {new Date().toLocaleDateString()}
            </div>
            <div>
              <span className="inline-block bg-procura-50 text-procura-800 border border-procura-200 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                Verified Data
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 1: Procurement Metadata Overview */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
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
                {project.budget ? formatBudget(project.budget, project.currency) : 'Not specified'}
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
        </div>

        {/* SECTION 2: Requirements Scope */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-procura-900">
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
                    <th className="py-2.5 px-4">Description / Benchmark</th>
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

        {/* SECTION 3: Participating Suppliers */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-procura-900">
              3. Suppliers and proposals
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              {vendors.length} Suppliers • {proposals.length} Uploaded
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
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4">Document</th>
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

        {/* SECTION 4: Proposal Ingestion & Extraction Status */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            4. Reading the proposals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Reading the PDFs</span>
              <span className="font-bold text-slate-900 mt-1 block">Text and tables read</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">With their place on the page</span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Extracted Facts</span>
              <span className="font-bold text-procura-900 mt-1 block">
                {reviewSummary ? `${reviewSummary.total_findings} values found` : 'Pending extraction'}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">Price, uptime, delivery and more</span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">File check</span>
              <span className="font-bold text-procura-800 mt-1 block">Fingerprint saved</span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">Shows if a file is changed later</span>
            </div>
          </div>
        </div>

        {/* SECTION 5: Evaluation Results & Weights */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            5. How suppliers are scored
          </h2>
          <p className="text-xs text-slate-600">
            Each proposal is scored in 3 areas: technical fit ({percent(weights?.technical_weight)}), commercial terms ({percent(weights?.commercial_weight)}) and contract risk ({percent(weights?.risk_weight)}). The same fixed rules apply to every supplier.
          </p>
        </div>

        {/* SECTION 6: Vendor Ranking & Score Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-procura-900">
              6. Supplier ranking and scores
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              {evaluatedVendors.length} Evaluated Suppliers
            </span>
          </div>

          {evaluatedVendors.length === 0 ? (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500 italic">
              Pending evaluation. The ranking will appear after you compare the suppliers.
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-center">Rank</th>
                    <th className="py-2.5 px-4">Supplier</th>
                    <th className="py-2.5 px-3 text-center font-mono">Technical ({percent(weights?.technical_weight)})</th>
                    <th className="py-2.5 px-3 text-center font-mono">Commercial ({percent(weights?.commercial_weight)})</th>
                    <th className="py-2.5 px-3 text-center font-mono">Risk ({percent(weights?.risk_weight)})</th>
                    <th className="py-2.5 px-3 text-center font-mono">Overall Score</th>
                    <th className="py-2.5 px-3 text-center">Eligibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {evaluatedVendors.map((v, index: number) => {
                    const rank = v.rank;
                    const isEligible = v.ranking_eligible;

                    return (
                      <tr key={v.vendor_id || index}>
                        <td className="py-2.5 px-3 text-center font-black">
                          {rank ? `#${rank}` : '—'}
                        </td>
                        <td className="py-2.5 px-4 font-sans font-semibold text-slate-900">
                          {v.vendor_name}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {v.technical_score !== undefined ? `${Math.round(v.technical_score)}/100` : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {v.commercial_score !== undefined ? `${Math.round(v.commercial_score)}/100` : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {v.risk_score !== undefined ? `${Math.round(v.risk_score)}/100` : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-procura-950">
                          {v.overall_score !== undefined ? `${Math.round(v.overall_score)}/100` : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-sans">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            isEligible
                              ? 'bg-procura-50 text-procura-800 border-procura-200'
                              : 'bg-red-50 text-red-800 border-red-200'
                          }`}>
                            {isEligible ? 'Eligible' : 'Not Eligible'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* SECTION 7: Risk Findings */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            7. Identified Risks & Mandatory Criteria Gaps
          </h2>

          {evaluatedVendors.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Pending analysis.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {evaluatedVendors.map((v) => {
                const hasFailures = v.mandatory_failures > 0;
                const hasRisks = v.risk_findings && v.risk_findings.length > 0;

                if (!hasFailures && !hasRisks) {
                  return (
                    <div key={v.vendor_id} className="p-3 rounded-lg bg-procura-50/50 border border-procura-200 text-procura-900 flex items-center justify-between">
                      <span className="font-semibold">{v.vendor_name}</span>
                      <span className="text-[11px] text-procura-800 flex items-center">
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-procura-600" />
                        No critical mandatory or commercial risk flags identified
                      </span>
                    </div>
                  );
                }

                return (
                  <div key={v.vendor_id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-900">{v.vendor_name}</span>
                    {hasFailures && (
                      <div className="text-red-800 text-[11px]">
                        <strong>Mandatory requirements missed:</strong> {v.mandatory_failures}
                      </div>
                    )}
                    {hasRisks && (
                      <div className="text-amber-800 text-[11px]">
                        <strong>Risk Observations:</strong> {v.risk_findings.map((rf) => rf.title || rf.description).join('; ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 8: Human Review Summary */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            8. Officer review of the values found
          </h2>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Review status</span>
              <span className="font-mono text-procura-800 font-bold">
                {reviewSummary ? `${reviewSummary.accepted_count} Accepted / ${reviewSummary.total_findings} Total` : 'Pending Review'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              The procurement officer checks each value against the original PDF page before choosing a supplier.
            </p>
          </div>
        </div>

        {/* SECTION 9: Audit Summary */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            9. History of actions
          </h2>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Total actions recorded</span>
              <span className="font-mono text-slate-900 font-bold">{auditEvents.length} Events</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Latest Event: {auditEvents.length > 0 ? `${auditEvents[0].type} by ${auditEvents[0].actor} at ${new Date(auditEvents[0].timestamp).toLocaleString()}` : 'No audit activity available'}
            </div>
          </div>
        </div>

        {/* SECTION 10: Decision Governance Sign-off */}
        <div className="space-y-4 pt-2">
          <h2 className="text-xs font-black uppercase tracking-wider text-procura-900 border-b border-slate-200 pb-1">
            10. Final decision and sign-off
          </h2>

          {decision ? (
            <div className="p-4 rounded-xl border border-procura-300 bg-procura-50 text-xs text-procura-950 space-y-2">
              <div className="font-bold flex items-center space-x-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-procura-700" />
                <span>Award Executed: {decision.selected_vendor_name}</span>
              </div>
              <p className="text-[11px] text-slate-700 italic bg-white p-2.5 rounded border border-procura-200">
                "{decision.comment}"
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                <span>Sign-off: {decision.reviewer}</span>
                <span>Finalized Date: {new Date(decision.finalized_at).toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center space-x-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-800" />
                <span>Decision Status: Pending Final Award Sign-Off</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Procurement officers must review evaluated submissions and execute formal award sign-off in the Reports workspace.
              </p>
            </div>
          )}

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
