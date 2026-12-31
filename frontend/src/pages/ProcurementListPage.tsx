import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  FolderKanban,
  Calendar,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { formatBudget } from '../services/rfqService';
import { PageHeader } from '../components/PageHeader';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useProcurement } from '../context/ProcurementContext';

export const ProcurementListPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, isLoading, error, refreshProjects } = useProcurement();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Procurement Projects"
        subtitle="Compare supplier PDFs and track decisions."
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects' },
        ]}
        actions={
          <div className="flex items-center space-x-2">
            <button
              onClick={() => refreshProjects()}
              className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium px-3 py-2 text-xs shadow-xs transition-colors"
              title="Refresh project list"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-procura-700' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/procurement/new"
              className="inline-flex items-center space-x-2 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-medium px-4 py-2 text-xs shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>New Procurement</span>
            </Link>
          </div>
        }
      />

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or categories..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-procura-700/20 focus:border-procura-700"
          />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-procura-700/20 focus:border-procura-700"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-slate-400 font-medium">
            {filteredProjects.length} Project{filteredProjects.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Projects List or Empty State */}
      {isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-procura-700 mb-2" />
          <p className="text-xs text-slate-500">Loading procurement projects from database...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={searchQuery ? 'No matching projects found' : 'No procurement projects yet'}
          description={
            searchQuery
              ? 'Try adjusting your search criteria or clear filters.'
              : 'Create your first procurement project to define criteria and evaluate proposals.'
          }
          action={
            <button
              onClick={() => navigate('/procurement/new')}
              className="inline-flex items-center space-x-2 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-medium px-4 py-2 text-xs shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Procurement</span>
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Project Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Budget
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Deadline
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-center">
                    Entities
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/procurement/${project.id}`)}
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-procura-50 text-procura-800 flex items-center justify-center border border-procura-200/60">
                          <FolderKanban className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-procura-800 transition-colors">
                            {project.name}
                          </div>
                          {project.description && (
                            <div className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">
                              {project.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-slate-700">
                        {project.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {project.budget ? (
                        <span>
                          {formatBudget(project.budget, project.currency)}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unset</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {project.deadline ? (
                        <div className="flex items-center text-slate-700">
                          <Calendar className="h-3.5 w-3.5 mr-1 text-slate-400" />
                          <span>{project.deadline}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">No deadline</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge label={project.status} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="inline-flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
                        <span title="Requirements Count">
                          {project.requirementsCount || 0} reqs
                        </span>
                        <span>•</span>
                        <span title="Vendors Count">
                          {project.vendorsCount || 0} vendors
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/procurement/${project.id}`}
                        className="inline-flex items-center text-xs font-semibold text-procura-800 hover:text-procura-950 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>Workspace</span>
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
