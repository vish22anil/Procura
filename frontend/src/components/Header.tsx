import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConnectionStatus } from './ConnectionStatus';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Executive Dashboard',
  subtitle = 'Overview of procurement evaluations and pipeline metrics',
}) => {
  const { officer, signOut } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between gap-4 flex-shrink-0">
      {/* Page Title & Breadcrumb */}
      <div className="min-w-0">
        <div className="flex items-center space-x-2">
          <h1 className="truncate text-base font-semibold text-slate-900">{title}</h1>
        </div>
        <p className="truncate text-xs text-slate-500">{subtitle}</p>
      </div>

      {/* Action Area & Badges */}
      <div className="flex flex-shrink-0 items-center space-x-4 whitespace-nowrap">
        {/* Compact Connection Indicator */}
        <ConnectionStatus compact={true} />

        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
          <div className="text-right">
            <div className="text-xs font-medium text-slate-800">{officer?.name}</div>
            <div className="text-[10px] text-slate-400">{officer?.company}</div>
          </div>
          <button title="Log out" onClick={signOut} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
