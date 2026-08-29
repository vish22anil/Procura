import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';

interface AppLayoutProps {
  children: (activeTab: string) => React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return {
          title: 'Executive Procurement Dashboard',
          subtitle: 'Real-time overview of procurement operations, evaluations, and platform health',
        };
      case 'projects':
        return {
          title: 'Procurement Projects',
          subtitle: 'Active and archived sourcing events and RFQs',
        };
      case 'vendors':
        return {
          title: 'Vendor Registry & Risk Ratings',
          subtitle: 'Directory of approved enterprise suppliers and performance baselines',
        };
      case 'proposals':
        return {
          title: 'Proposal Analysis & Evidence',
          subtitle: 'Multi-vendor proposal extraction, comparison matrices, and citations',
        };
      case 'analytics':
        return {
          title: 'Spend & Risk Intelligence',
          subtitle: 'Cost benchmarking, compliance anomalies, and market trends',
        };
      case 'settings':
        return {
          title: 'Platform Settings & Governance',
          subtitle: 'Role-based access, API connections, and scoring weights',
        };
      default:
        return {
          title: 'Procura Enterprise',
          subtitle: 'Procurement Intelligence Platform',
        };
    }
  };

  const { title, subtitle } = getPageTitle(activeTab);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} onTabSelect={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header title={title} subtitle={subtitle} />

        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-7xl">
            {children(activeTab)}
          </div>
        </main>
      </div>
    </div>
  );
};
