import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';

export const AppLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const getPageMeta = (pathname: string) => {
    if (pathname === '/' || pathname === '/dashboard') {
      return {
        title: 'Home',
        subtitle: 'Your pending procurement work',
      };
    }
    if (pathname.startsWith('/rfqs')) {
      return {
        title: 'Enquiries (RFQ)',
        subtitle: 'Create, send, compare and approve',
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
    if (pathname.includes('/reports/preview')) {
      return {
        title: 'Executive Report Preview',
        subtitle: 'Printable executive brief and audit provenance sign-off',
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
        subtitle: 'Scoring weights for PDF proposal review',
      };
    }
    return {
      title: 'Procura Enterprise',
      subtitle: 'Procurement Intelligence Platform',
    };
  };

  const { title, subtitle } = getPageMeta(location.pathname);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans print:h-auto print:w-auto print:overflow-visible print:bg-white">
      {/* Sidebar Navigation (Hidden in Print) */}
      <div className="print:hidden h-full flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0 print:overflow-visible print:w-full">
        <div className="print:hidden">
          <Header title={title} subtitle={subtitle} />
        </div>

        <main className="flex-1 overflow-y-auto p-8 print:p-0 print:overflow-visible">
          <div className="mx-auto max-w-7xl print:max-w-none print:w-full">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
};
