import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  FileSpreadsheet,
  BarChart3,
  Settings,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { ConnectionStatus } from './ConnectionStatus';

interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: React.ElementType;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const location = useLocation();

  const navigationItems: NavigationItem[] = [
    { id: 'dashboard', label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { id: 'rfqs', label: 'Enquiries (RFQ)', path: '/rfqs', icon: Send },
    { id: 'projects', label: 'PDF Proposal Review', path: '/procurement', icon: FolderKanban },
    { id: 'vendors', label: 'Suppliers', path: '/vendors', icon: Building2 },
    { id: 'proposals', label: 'Proposals', path: '/proposals', icon: FileSpreadsheet },
    { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
  ];

  const isItemActive = (item: NavigationItem) => {
    if (item.path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col h-screen select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center space-x-3 group">
          <div className="h-9 w-9 rounded-lg bg-procura-200 flex items-center justify-center shadow-xs group-hover:bg-procura-300 transition-colors">
            <ShieldCheck className="h-5 w-5 text-procura-700" />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-900 tracking-tight group-hover:text-procura-900 transition-colors">
              Procura
            </span>
            <span className="ml-1.5 text-[10px] uppercase font-semibold text-procura-700 bg-procura-50 px-1.5 py-0.5 rounded border border-procura-200/60">
              Enterprise
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Platform
        </div>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);

          return (
            <Link
              key={item.id}
              to={item.path}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                active
                  ? 'bg-procura-200 text-procura-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-procura-700' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-white/70 text-procura-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom Connection Status & Meta */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
        <ConnectionStatus />

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Procurement for factories</span>
          <span className="font-mono font-semibold text-procura-700">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
};
