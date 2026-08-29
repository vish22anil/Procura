import React, { useState } from 'react';
import { PlusCircle, Shield, Layers, Info } from 'lucide-react';

export const WelcomeBanner: React.FC = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 p-8 text-white shadow-md border border-emerald-800/60">
        {/* Subtle decorative background pattern */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 h-64 w-64 rounded-full bg-emerald-700/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 bottom-0 h-40 w-40 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-medium text-emerald-200 border border-emerald-600/40 mb-4">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span>Autonomous Intelligence & Evidence-Based Sourcing</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
            Procurement intelligence, built for better decisions.
          </h2>

          <p className="mt-2.5 text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-2xl font-normal">
            Compare vendor proposals, uncover risks, and make evidence-backed procurement decisions.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center space-x-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2.5 text-sm shadow-sm transition-all duration-150 hover:shadow-md active:scale-95 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Procurement</span>
            </button>

            <a
              href="#roadmap"
              className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 font-medium px-4 py-2.5 text-sm border border-emerald-700/60 transition-colors"
            >
              <Layers className="h-4 w-4 text-emerald-400" />
              <span>View System Architecture</span>
            </a>
          </div>
        </div>
      </div>

      {/* Info Modal for "Create Procurement" Button */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Procurement Workflow Pipeline
                </h3>
                <p className="text-xs text-slate-500">Milestone Roadmap Notice</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              You are currently in <strong>Phase 1 (Application Foundation)</strong>. The multi-agent RFQ ingestion, vendor proposal parsing, and document extraction engine will be connected in <strong>Phase 2</strong>.
            </p>

            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500 border border-slate-200 space-y-1">
              <div className="font-semibold text-slate-700">Upcoming Capabilities:</div>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Automated RFQ synthesis & parameter mapping</li>
                <li>Multi-vendor line item & SLA extraction</li>
                <li>Document citation & evidence explorer</li>
              </ul>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
