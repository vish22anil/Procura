import React from 'react';
import { History, ShieldCheck, UserCheck, Clock } from 'lucide-react';
import { AuditEvent } from '../types';

interface AuditTrailTimelineProps {
  events?: AuditEvent[];
}

export const AuditTrailTimeline: React.FC<AuditTrailTimelineProps> = ({ events = [] }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Audit Trail & Provenance</h3>
            <p className="text-xs text-slate-500">
              Cryptographically timestamped action logs for regulatory compliance and procurement auditing
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono font-medium text-slate-400 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md">
          {events.length} Recorded Events
        </span>
      </div>

      {/* Timeline Content */}
      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-2">
          <Clock className="mx-auto h-8 w-8 text-slate-400 mb-1" />
          <h4 className="text-sm font-bold text-slate-800">No audit activity available</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Audit events will appear as Procura records project activity, requirement updates, proposal uploads, and review decisions.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {events.map((evt) => (
            <div key={evt.id} className="relative group text-xs">
              {/* Dot */}
              <div className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-700 shadow-xs" />

              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-1.5">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span className="font-semibold text-slate-800 uppercase tracking-wide">
                    {evt.type.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono">{new Date(evt.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-slate-700 font-medium">{evt.description}</p>
                <div className="flex items-center space-x-2 text-slate-400 text-[11px] pt-1">
                  <UserCheck className="h-3 w-3" />
                  <span>Actor: {evt.actor}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Provenance Foundation Notice */}
      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1">
        <div className="font-semibold text-slate-800 flex items-center space-x-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-800" />
          <span>Audit Provenance Model:</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Every evaluation finding links to an immutable audit record containing: <strong>Actor ID</strong>, <strong>ISO 8601 Timestamp</strong>, <strong>Source Document ID</strong>, <strong>Page & Bounding Box</strong>, and <strong>Deterministic Rule Hash</strong>.
        </p>
      </div>
    </div>
  );
};
