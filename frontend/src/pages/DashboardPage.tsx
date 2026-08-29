import React from 'react';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { DashboardStats } from '../components/DashboardStats';
import { RecentProjectsPlaceholder } from '../components/RecentProjectsPlaceholder';
import { Layers } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* 1. Welcome Section */}
      <WelcomeBanner />

      {/* 2. Pipeline Stat Cards */}
      <DashboardStats />

      {/* 3. Recent Projects & Sourcing Events */}
      <RecentProjectsPlaceholder />

      {/* 4. Architecture & Foundation Status */}
      <div id="roadmap" className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">
              System Architecture & Component Readiness
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Phase 1: Foundation
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Frontend Layer */}
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-950">1. Client Layer</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              React + TypeScript + Vite dashboard with dark-green visual identity.
            </p>
          </div>

          {/* Backend API Layer */}
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-950">2. API Gateway</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              FastAPI backend with CORS, Pydantic settings, and /health endpoint.
            </p>
          </div>

          {/* Database & ORM */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">3. Persistence</span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-200/80 px-1.5 py-0.5 rounded">Phase 2</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              SQLAlchemy & Alembic configured; business schema in next phase.
            </p>
          </div>

          {/* Intelligence & ML */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">4. Intelligence</span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-200/80 px-1.5 py-0.5 rounded">Phase 2</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Document extraction, vector matching & rule-based scoring engines.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
