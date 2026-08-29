import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  FileSpreadsheet,
  BarChart3,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { ConnectionStatus } from './ConnectionStatus';

interface SidebarProps {
  activeTab: string;
  onTabSelect: (tabId: string) => void;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  inDev?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabSelect }) => {
  const navigationItems: NavigationItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Procurement Projects', icon: FolderKanban, badge: 'Phase 2', inDev: true },
    { id: 'vendors', label: 'Vendors', icon: Building2, inDev: true },
    { id: 'proposals', label: 'Proposals', icon: FileSpreadsheet, inDev: true },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, inDev: true },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col h-screen select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-lg bg-emerald-900 flex items-center justify-center shadow-sm">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              Procura
            </span>
            <span className="ml-1.5 text-[10px] uppercase font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
              Enterprise
            </span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Platform
        </div>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emerald-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-emerald-300' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-emerald-800 text-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Connection Status & Meta */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
        <ConnectionStatus />
        
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Phase 1: Foundation</span>
          <span className="font-mono">v0.1.0</span>
        </div>
      </div>
    </aside>
  );
};
