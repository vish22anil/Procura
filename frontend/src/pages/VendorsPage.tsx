import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Building2, Globe, Mail, CheckCircle2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { useProcurement } from '../context/ProcurementContext';

export const VendorsPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getVendors, addVendor } = useProcurement();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const vendors = projectId ? getVendors(projectId) : [];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Vendor Name is required.';
    }

    if (contactEmail && !/\S+@\S+\.\S+/.test(contactEmail)) {
      newErrors.contactEmail = 'Please enter a valid email address.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      await addVendor({
        projectId,
        name: name.trim(),
        description: description.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        website: website.trim() || undefined,
      });

      // Reset & close
      setName('');
      setDescription('');
      setContactEmail('');
      setWebsite('');
      setErrors({});
      setIsModalOpen(false);
    } catch (err: any) {
      setApiError(err?.message || 'Failed to register vendor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Vendors</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage vendors participating in this procurement.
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
          <span>Add Vendor</span>
        </button>
      </div>

      {/* List or Empty State */}
      {vendors.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No vendors added yet"
          description="Add participating vendors to this procurement project."
          action={
            <button
              onClick={() => {
                setApiError(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white font-medium px-3.5 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add First Vendor</span>
            </button>
          }
          footerNote="Once vendors are registered, upload their PDF proposals to trigger automatic clause extraction and scoring."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Vendor Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Website
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Contact Email
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Proposal Status
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-7 w-7 rounded-md bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <span>{vendor.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {vendor.website ? (
                        <a
                          href={
                            vendor.website.startsWith('http')
                              ? vendor.website
                              : `https://${vendor.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-emerald-800 hover:text-emerald-950 font-medium underline underline-offset-2"
                        >
                          <Globe className="h-3 w-3 mr-1 text-slate-400" />
                          <span>{vendor.website.replace(/^https?:\/\//, '')}</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unspecified</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {vendor.contactEmail ? (
                        <div className="flex items-center text-slate-700 font-mono text-[11px]">
                          <Mail className="h-3 w-3 mr-1 text-slate-400" />
                          <span>{vendor.contactEmail}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unspecified</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge label={vendor.proposalStatus} />
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-[11px] leading-relaxed">
                      {vendor.description || (
                        <span className="text-slate-400 italic">No notes</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Vendor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register Participating Vendor"
        subtitle="Add a vendor entity to track proposals, pricing schedules, and compliance."
        maxWidth="lg"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          {apiError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {apiError}
            </div>
          )}

          <FormField
            label="Vendor / Company Name"
            id="ven-name"
            required
            error={errors.name}
            helperText="Official legal entity or vendor trade name."
          >
            <input
              id="ven-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CloudScale Solutions Inc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Contact Email"
              id="ven-email"
              error={errors.contactEmail}
              helperText="Vendor representative or sales engineer email."
            >
              <input
                id="ven-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="sales@vendor.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 font-mono"
              />
            </FormField>

            <FormField
              label="Website / Portal"
              id="ven-website"
              helperText="Official company URL."
            >
              <input
                id="ven-website"
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://vendor.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
              />
            </FormField>
          </div>

          <FormField
            label="Vendor Background / Capabilities"
            id="ven-desc"
            helperText="Key domain strengths, past performance notes, or vendor certifications."
          >
            <textarea
              id="ven-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes on supplier capabilities, geographic coverage, or previous engagements..."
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
              <span>{isSubmitting ? 'Saving...' : 'Save Vendor'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
