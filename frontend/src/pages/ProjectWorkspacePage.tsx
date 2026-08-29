import React from 'react';
import {
  useParams,
  useLocation,
  Link,
  Outlet,
} from 'react-router-dom';
import {
  FolderKanban,
  DollarSign,
  Calendar,
  ListChecks,
  Building2,
  FileSpreadsheet,
  Cpu,
  ArrowLeft,
  LayoutDashboard,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';
import { WorkspaceOverviewTab } from './WorkspaceOverviewTab';

interface TabItem {
  id: string;
  label: string;
  path: string;
  icon: React.ElementType;
  count?: number;
  inDev?: boolean;
}

export const ProjectWorkspacePage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const location = useLocation();
  const { getProject, getRequirements, getVendors, getProposals } = useProcurement();

  const project = projectId ? getProject(projectId) : undefined;
  const requirements = projectId ? getRequirements(projectId) : [];
  const vendors = projectId ? getVendors(projectId) : [];
  const proposals = projectId ? getProposals(projectId) : [];

  if (!project) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <FolderKanban className="mx-auto h-12 w-12 text-slate-400 mb-3" />
        <h3 className="text-base font-bold text-slate-900">Project Not Found</h3>
        <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
          The requested procurement project ID does not exist in local session storage.
        </p>
        <div className="mt-6">
          <Link
            to="/procurement"
            className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  // Determine current active subview from pathname
  const currentPath = location.pathname;
  const isRequirements = currentPath.endsWith('/requirements');
  const isVendors = currentPath.endsWith('/vendors');
  const isProposals = currentPath.includes('/proposals');
  const isOverview = !isRequirements && !isVendors && !isProposals;

  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      path: `/procurement/${project.id}`,
      icon: LayoutDashboard,
    },
    {
      id: 'requirements',
      label: 'Requirements',
      path: `/procurement/${project.id}/requirements`,
      icon: ListChecks,
      count: requirements.length,
    },
    {
      id: 'vendors',
      label: 'Vendors',
      path: `/procurement/${project.id}/vendors`,
      icon: Building2,
      count: vendors.length,
    },
    {
      id: 'proposals',
      label: 'Proposals',
      path: `/procurement/${project.id}/proposals`,
      icon: FileSpreadsheet,
      count: proposals.length,
    },
    {
      id: 'evaluation',
      label: 'Evaluation',
      path: '#evaluation',
      icon: Cpu,
      inDev: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <PageHeader
        title={project.name}
        subtitle={`${project.category} Procurement Initiative`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects', path: '/procurement' },
          { label: project.name },
        ]}
        badge={<StatusBadge label={project.status} />}
        actions={
          <Link
            to="/procurement"
            className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Projects</span>
          </Link>
        }
      />

      {/* Summary Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Budget */}
        <MetricCard
          label="Budget Allocation"
          value={
            project.budget
              ? `${project.currency} ${project.budget.toLocaleString()}`
              : '--'
          }
          description={
            project.budget ? 'Approved ceiling amount' : 'No budget set'
          }
          icon={<DollarSign className="h-4 w-4" />}
          isPlaceholder={!project.budget}
        />

        {/* Deadline */}
        <MetricCard
          label="Submission Deadline"
          value={project.deadline || '--'}
          description={
            project.deadline ? 'Target proposal cutoff' : 'No deadline set'
          }
          icon={<Calendar className="h-4 w-4" />}
          isPlaceholder={!project.deadline}
        />

        {/* Requirements */}
        <MetricCard
          label="Requirements"
          value={requirements.length}
          description="Evaluation criteria defined"
          icon={<ListChecks className="h-4 w-4" />}
        />

        {/* Vendors */}
        <MetricCard
          label="Participating Vendors"
          value={vendors.length}
          description="Registered enterprise suppliers"
          icon={<Building2 className="h-4 w-4" />}
        />

        {/* Proposals */}
        <MetricCard
          label="Proposals Ingested"
          value={proposals.length}
          description="Uploaded vendor submissions"
          icon={<FileSpreadsheet className="h-4 w-4" />}
        />
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2" aria-label="Workspace Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              (tab.id === 'overview' && isOverview) ||
              (tab.id === 'requirements' && isRequirements) ||
              (tab.id === 'vendors' && isVendors) ||
              (tab.id === 'proposals' && isProposals);

            if (tab.inDev) {
              return (
                <div
                  key={tab.id}
                  title="Coming in the next phase"
                  className="flex items-center space-x-2 px-4 py-3 text-xs font-medium text-slate-400 cursor-not-allowed border-b-2 border-transparent"
                >
                  <Icon className="h-4 w-4 text-slate-300" />
                  <span>{tab.label}</span>
                  <span className="text-[9px] uppercase font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    Next Phase
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={`flex items-center space-x-2 px-4 py-3 text-xs font-semibold transition-all border-b-2 ${
                  isActive
                    ? 'border-emerald-900 text-emerald-900 bg-emerald-50/50'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-emerald-800' : 'text-slate-400'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                      isActive
                        ? 'bg-emerald-900 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Tab Content Rendering */}
      <div>
        {isOverview ? (
          <WorkspaceOverviewTab project={project} />
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};
