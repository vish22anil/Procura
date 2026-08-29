import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';

export const AppLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const getPageMeta = (pathname: string) => {
    if (pathname === '/' || pathname === '/dashboard') {
      return {
        title: 'Executive Procurement Dashboard',
        subtitle: 'Real-time overview of procurement operations, evaluations, and platform health',
      };
    }
    if (pathname === '/procurement') {
      return {
        title: 'Procurement Projects',
        subtitle: 'Manage sourcing initiatives, evaluate proposals, and track procurement decisions',
      };
    }
    if (pathname === '/procurement/new') {
      return {
        title: 'New Procurement Project',
        subtitle: 'Configure scope, category, and evaluation objectives',
      };
    }
    if (pathname.startsWith('/procurement/')) {
      return {
        title: 'Procurement Workspace',
        subtitle: 'Project configuration, criteria, and vendor management',
      };
    }
    if (pathname === '/settings') {
      return {
        title: 'Platform Governance & Settings',
        subtitle: 'Role-based access, API connections, and scoring weights',
      };
    }
    return {
      title: 'Procura Enterprise',
      subtitle: 'Procurement Intelligence Platform',
    };
  };

  const { title, subtitle } = getPageMeta(location.pathname);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header title={title} subtitle={subtitle} />

        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-7xl">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
};
