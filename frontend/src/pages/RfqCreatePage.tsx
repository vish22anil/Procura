import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { rfqService } from '../services/rfqService';
import { LineItem, PROCUREMENT_CATEGORIES } from '../types';

const CERTIFICATIONS = ['ISO 9001', 'IATF 16949', 'ISO 14001', 'ISO 45001'];
const emptyItem: LineItem = { part_number: '', description: '', quantity: 1, unit: 'pcs' };
const emptySupplier = { name: '', email: '' };

export const RfqCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: PROCUREMENT_CATEGORIES[0] as string,
    currency: 'INR',
    delivery_location: '',
    quote_deadline: '',
    required_by: '',
    payment_days: 30,
    warranty_months: 12,
    notes: '',
  });
  const [certifications, setCertifications] = useState<string[]>([]);
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [suppliers, setSuppliers] = useState([{ ...emptySupplier }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const created = await rfqService.create({ ...form, certifications, items, suppliers });
      navigate(`/rfqs/${created.id}`, { state: { links: created.links } });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = 'text', required = true) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className="input mt-1"
        type={type}
        required={required}
        min={type === 'number' ? 0 : undefined}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
      />
    </label>
  );

  const setItem = (index: number, patch: Partial<LineItem>) =>
    setItems(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const setSupplier = (index: number, patch: Partial<typeof emptySupplier>) =>
    setSuppliers(suppliers.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <section className="card space-y-4">
        <h2 className="font-semibold">1. What do you need?</h2>
        {field('title', 'Title, for example "CR steel sheets for March"')}
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Category
            <select className="input mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {PROCUREMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          {field('delivery_location', 'Deliver to (plant or warehouse)')}
          {field('quote_deadline', 'Quotations due by', 'date')}
          {field('required_by', 'Material needed by', 'date')}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">2. Items</h2>
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2">
            <input aria-label="Part number" placeholder="Part no." className="input col-span-6 md:col-span-2" value={item.part_number} onChange={(e) => setItem(i, { part_number: e.target.value })} />
            <input aria-label="Description" placeholder="Description" required className="input col-span-6 md:col-span-6" value={item.description} onChange={(e) => setItem(i, { description: e.target.value })} />
            <input aria-label="Quantity" type="number" min="0.001" step="any" required className="input col-span-6 md:col-span-2" value={item.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} />
            <input aria-label="Unit" required className="input col-span-4 md:col-span-1" value={item.unit} onChange={(e) => setItem(i, { unit: e.target.value })} />
            <button type="button" aria-label="Remove item" className="btn-secondary col-span-2 md:col-span-1" disabled={items.length === 1} onClick={() => setItems(items.filter((_, x) => x !== i))}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={() => setItems([...items, { ...emptyItem }])}>
          <Plus className="h-4 w-4" /> Add item
        </button>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">3. Your terms</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {field('payment_days', 'You will pay within (days)', 'number')}
          {field('warranty_months', 'Warranty needed (months)', 'number')}
        </div>
        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="mb-2 font-medium text-slate-700">Required certifications</legend>
          {CERTIFICATIONS.map((c) => (
            <label key={c} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={certifications.includes(c)}
                onChange={(e) => setCertifications(e.target.checked ? [...certifications, c] : certifications.filter((x) => x !== c))}
              />
              {c}
            </label>
          ))}
        </fieldset>
        {field('notes', 'Notes for suppliers (optional)', 'text', false)}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">4. Suppliers to ask</h2>
        {suppliers.map((s, i) => (
          <div key={i} className="grid grid-cols-12 gap-2">
            <input aria-label="Supplier name" placeholder="Company name" required className="input col-span-5" value={s.name} onChange={(e) => setSupplier(i, { name: e.target.value })} />
            <input aria-label="Supplier email" placeholder="Email" type="email" required className="input col-span-5" value={s.email} onChange={(e) => setSupplier(i, { email: e.target.value })} />
            <button type="button" aria-label="Remove supplier" className="btn-secondary col-span-2" disabled={suppliers.length === 1} onClick={() => setSuppliers(suppliers.filter((_, x) => x !== i))}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={() => setSuppliers([...suppliers, { ...emptySupplier }])}>
          <Plus className="h-4 w-4" /> Add supplier
        </button>
      </section>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn-primary" disabled={busy}>Create enquiry and get supplier links</button>
    </form>
  );
};
