import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Info, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { FormField } from '../components/FormField';
import { useProcurement } from '../context/ProcurementContext';
import { ProcurementCategory, Currency } from '../types';

export const CreateProcurementPage: React.FC = () => {
  const navigate = useNavigate();
  const { createProject } = useProcurement();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProcurementCategory>('IT & Software');
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [deadline, setDeadline] = useState('');
  const [evaluationObjective, setEvaluationObjective] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const categories: ProcurementCategory[] = [
    'IT & Software',
    'Infrastructure',
    'Professional Services',
    'Equipment',
    'Marketing',
    'Logistics',
    'Other',
  ];

  const currencies: Currency[] = ['USD', 'INR', 'EUR', 'GBP'];

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Project Name is required.';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Project Name must be at least 3 characters.';
    }

    if (!category) {
      newErrors.category = 'Procurement Category is required.';
    }

    if (budget && isNaN(Number(budget))) {
      newErrors.budget = 'Budget must be a valid number.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      // Save project via backend API and retrieve real database UUID
      const newProject = await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        budget: budget ? Number(budget) : null,
        currency,
        deadline: deadline || null,
        evaluationObjective: evaluationObjective.trim() || undefined,
      });

      navigate(`/procurement/${newProject.id}`);
    } catch (err: any) {
      setApiError(err?.message || 'Unable to create project. Please verify API connection.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Create Procurement Project"
        subtitle="Define project scope, category, and evaluation objectives for multi-vendor sourcing."
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Procurement Projects', path: '/procurement' },
          { label: 'New Project' },
        ]}
        actions={
          <Link
            to="/procurement"
            className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Cancel</span>
          </Link>
        }
      />

      {/* Backend Integration Active Notice */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-900 shadow-xs">
        <div className="flex items-start space-x-3">
          <Info className="h-5 w-5 text-emerald-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-emerald-950">
              PostgreSQL Sourcing Persistence Active
            </div>
            <p className="text-emerald-800 leading-relaxed">
              New projects are initialized in the database, assigned a cryptographic UUID, and registered with a <code>procurement_created</code> audit provenance event.
            </p>
          </div>
        </div>
      </div>

      {apiError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          {apiError}
        </div>
      )}

      {/* Main Creation Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs space-y-6"
        noValidate
      >
        {/* Project Name */}
        <FormField
          label="Project Name"
          id="project-name"
          required
          error={errors.name}
          helperText="A clear and specific title for this procurement event."
        >
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Enterprise Cloud Migration & Security Audit RFQ"
            className={`w-full rounded-lg border px-3.5 py-2 text-xs transition-colors focus:outline-hidden ${
              errors.name
                ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                : 'border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600'
            }`}
          />
        </FormField>

        {/* Description */}
        <FormField
          label="Description"
          id="project-description"
          helperText="Brief summary of the business requirements and sourcing context."
        >
          <textarea
            id="project-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the scope of work, technical requirements, and target outcomes..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 transition-colors"
          />
        </FormField>

        {/* Category and Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Procurement Category"
            id="project-category"
            required
            error={errors.category}
          >
            <select
              id="project-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProcurementCategory)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 transition-colors cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Initial Status" id="project-status" helperText="All new procurements initialize as Draft.">
            <input
              id="project-status"
              type="text"
              value="Draft"
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-500 cursor-not-allowed"
            />
          </FormField>
        </div>

        {/* Budget & Currency */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <FormField
              label="Estimated Budget"
              id="project-budget"
              error={errors.budget}
              helperText="Optional target allocation or ceiling budget."
            >
              <input
                id="project-budget"
                type="number"
                min="0"
                step="any"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 250000"
                className={`w-full rounded-lg border px-3.5 py-2 text-xs transition-colors focus:outline-hidden ${
                  errors.budget
                    ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600'
                }`}
              />
            </FormField>
          </div>

          <div>
            <FormField label="Currency" id="project-currency">
              <select
                id="project-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 transition-colors cursor-pointer font-mono"
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </div>

        {/* Procurement Deadline */}
        <FormField
          label="Procurement Deadline"
          id="project-deadline"
          helperText="Target date for vendor proposal submission."
        >
          <input
            id="project-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 transition-colors"
          />
        </FormField>

        {/* Evaluation Objective */}
        <FormField
          label="Evaluation Objective"
          id="project-objective"
          helperText="Key priorities (e.g., lowest total cost of ownership, SLA uptime, fast delivery timeline)."
        >
          <textarea
            id="project-objective"
            rows={2}
            value={evaluationObjective}
            onChange={(e) => setEvaluationObjective(e.target.value)}
            placeholder="e.g. Optimize for 99.99% SLA reliability, SOC 2 compliance, and delivery within 90 days."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 transition-colors"
          />
        </FormField>

        {/* Form Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <Link
            to="/procurement"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-5 py-2.5 text-xs shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{isSubmitting ? 'Creating Project...' : 'Create Procurement'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
