import React from 'react';
import { Link } from 'react-router-dom';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { DashboardStats } from '../components/DashboardStats';
import { RecentProjectsPlaceholder } from '../components/RecentProjectsPlaceholder';
import {
  FileSpreadsheet,
  BarChart3,
  ShieldCheck,
  Award,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* 1. Welcome Section */}
      <WelcomeBanner />

      {/* 2. Pipeline Stat Cards */}
      <DashboardStats />

      {/* 3. Recent Projects & Sourcing Events */}
      <RecentProjectsPlaceholder />

      {/* 4. Platform Intelligence Capabilities */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">
              Procurement Intelligence Capabilities
            </h3>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Production Ready
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Module 1 */}
          <Link
            to="/proposals"
            className="rounded-lg border border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-emerald-50/20 p-4 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-950">1. Proposal Ingestion</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Real PDF streaming, SHA-256 integrity checksums, and layout text extraction.
            </p>
          </Link>

          {/* Module 2 */}
          <Link
            to="/analytics"
            className="rounded-lg border border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-emerald-50/20 p-4 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                <BarChart3 className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-950">2. Deterministic Scoring</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Multi-criteria comparison matrix (Tech 45%, Commercial 40%, Risk 15%).
            </p>
          </Link>

          {/* Module 3 */}
          <Link
            to="/vendors"
            className="rounded-lg border border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-emerald-50/20 p-4 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-950">3. Human-in-the-Loop</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Real PDF canvas citation overlays, bounding boxes, and Accept / Reject actions.
            </p>
          </Link>

          {/* Module 4 */}
          <Link
            to="/procurement"
            className="rounded-lg border border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-emerald-50/20 p-4 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <Award className="h-4 w-4" />
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-950">4. Award Governance</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Official contract award sign-off, printable decision briefs, and RFC 4180 audit trails.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};
