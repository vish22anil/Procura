import React from 'react';
import { Search, Bell, HelpCircle } from 'lucide-react';
import { ConnectionStatus } from './ConnectionStatus';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Executive Dashboard',
  subtitle = 'Overview of procurement evaluations and pipeline metrics',
}) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between flex-shrink-0">
      {/* Page Title & Breadcrumb */}
      <div>
        <div className="flex items-center space-x-2">
          <h1 className="text-base font-semibold text-slate-900">{title}</h1>
        </div>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      {/* Action Area & Badges */}
      <div className="flex items-center space-x-4">
        {/* Compact Connection Indicator */}
        <ConnectionStatus compact={true} />

        {/* Global Search Placeholder */}
        <div className="relative hidden md:block">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search proposals, RFQs, vendors..."
            disabled
            className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-400 placeholder:text-slate-400 w-64 cursor-not-allowed"
          />
        </div>

        {/* Action Icons */}
        <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
          <button
            title="Notifications (In Development)"
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors relative"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button
            title="Platform Documentation"
            onClick={() => window.open('https://github.com', '_blank')}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>

        {/* Organization / User Badge */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-semibold text-xs border border-emerald-300">
            PR
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-medium text-slate-800">Procurement Officer</div>
            <div className="text-[10px] text-slate-400">Acme Enterprise</div>
          </div>
        </div>
      </div>
    </header>
  );
};
