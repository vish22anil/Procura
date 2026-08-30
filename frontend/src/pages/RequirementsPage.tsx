import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, ListChecks, CheckCircle2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { useProcurement } from '../context/ProcurementContext';
import { RequirementImportance } from '../types';

export const RequirementsPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getRequirements, addRequirement } = useProcurement();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technical Compliance');
  const [importance, setImportance] = useState<RequirementImportance>('Mandatory');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const requirements = projectId ? getRequirements(projectId) : [];

  const importanceOptions: RequirementImportance[] = [
    'Mandatory',
    'High',
    'Medium',
    'Low',
  ];

  const categoryOptions = [
    'Technical Compliance',
    'SLA & Availability',
    'Security & Data Governance',
    'Pricing & Commercial Terms',
    'Delivery & Milestones',
    'Support & Maintenance',
    'Other',
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Requirement Name is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      await addRequirement({
        projectId,
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        importance,
      });

      // Reset & close
      setName('');
      setDescription('');
      setCategory('Technical Compliance');
      setImportance('Mandatory');
      setErrors({});
      setIsModalOpen(false);
    } catch (err: any) {
      setApiError(err?.message || 'Failed to save requirement to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Requirements</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Define what vendors must satisfy before proposal evaluation.
          </p>
        </div>

        <button
          onClick={() => {
            setApiError(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Requirement</span>
        </button>
      </div>

      {/* List or Empty State */}
      {requirements.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No requirements defined"
          description="Add the criteria your vendors will be evaluated against."
          action={
            <button
              onClick={() => {
                setApiError(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add First Requirement</span>
            </button>
          }
          footerNote="Requirements establish the ground-truth benchmark that the future intelligence engine will use to audit proposal compliance."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Requirement Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Importance
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Description & Audit Criteria
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requirements.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 max-w-xs">
                      {req.name}
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-700">
                      {req.category || 'General'}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge label={req.importance} />
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-[11px] leading-relaxed">
                      {req.description || (
                        <span className="text-slate-400 italic">No description provided</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Requirement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Evaluation Requirement"
        subtitle="Establish criteria against which proposals will be extracted and audited."
        maxWidth="lg"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          {apiError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {apiError}
            </div>
          )}

          <FormField
            label="Requirement Name"
            id="req-name"
            required
            error={errors.name}
            helperText="Clear title of the specification, SLA target, or compliance standard."
          >
            <input
              id="req-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 99.99% Guaranteed Monthly Service Uptime SLA"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Category" id="req-category">
              <select
                id="req-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 cursor-pointer"
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Importance" id="req-importance">
              <select
                id="req-importance"
                value={importance}
                onChange={(e) => setImportance(e.target.value as RequirementImportance)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 cursor-pointer font-medium"
              >
                {importanceOptions.map((imp) => (
                  <option key={imp} value={imp}>
                    {imp}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField
            label="Detailed Description & Thresholds"
            id="req-desc"
            helperText="Specific penalty clauses, acceptable tolerances, or required certifications."
          >
            <textarea
              id="req-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact parameters (e.g. Penalty of 5% service credit per 1 hour of unexcused downtime)."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-4 py-2 text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{isSubmitting ? 'Saving...' : 'Save Requirement'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
