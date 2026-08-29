import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Shield, Layers } from 'lucide-react';

export const WelcomeBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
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
            onClick={() => navigate('/procurement/new')}
            className="inline-flex items-center space-x-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2.5 text-sm shadow-sm transition-all duration-150 hover:shadow-md active:scale-95 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create Procurement</span>
          </button>

          <Link
            to="/procurement"
            className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 font-medium px-4 py-2.5 text-sm border border-emerald-700/60 transition-colors"
          >
            <Layers className="h-4 w-4 text-emerald-400" />
            <span>View All Projects</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
