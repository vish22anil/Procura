import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { QuotationDocument, RfqDocument } from '../components/Documents';
import { SignaturePad } from '../components/SignaturePad';
import { formatMoney, rfqService } from '../services/rfqService';
import { PortalView } from '../types';

export const SupplierQuotePage: React.FC = () => {
  const { token = '' } = useParams();
  const [view, setView] = useState<PortalView | null>(null);
  const [prices, setPrices] = useState<string[]>([]);
  const [form, setForm] = useState({
    gst_percent: '18', delivery_days: '', payment_days: '', advance_percent: '0',
    warranty_months: '', remarks: '', signer_name: '', signer_title: '',
  });
  const [certifications, setCertifications] = useState<string[]>([]);
  const [signature, setSignature] = useState('');
  const [acceptNda, setAcceptNda] = useState(false);
  const [acceptDeclaration, setAcceptDeclaration] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rfqService.openEnquiry(token)
      .then((data) => {
        setView(data);
        setPrices(data.rfq.items.map(() => ''));
      })
      .catch((e) => setError(e.message));
  }, [token]);

  if (!view) return <p className="p-8 text-sm text-slate-600">{error || 'Loading…'}</p>;
  const { rfq, quotation } = view;

  const subtotal = rfq.items.reduce((sum, item, i) => sum + item.quantity * Number(prices[i] || 0), 0);
  const total = subtotal * (1 + Number(form.gst_percent || 0) / 100);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!signature) return setError('Please draw your signature.');
    setBusy(true);
    setError('');
    try {
      setView(await rfqService.submitQuotation(token, {
        ...form, unit_prices: prices.map(Number), certifications, signature,
        accept_nda: acceptNda, accept_declaration: acceptDeclaration,
      }));
      window.scrollTo(0, 0);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = 'number', required = true) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className="input mt-1" type={type} min={type === 'number' ? 0 : undefined} step="any" required={required}
        value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <h1 className="text-xl font-bold print:hidden">{rfq.buyer_company} has asked {view.supplier_name} for a quotation</h1>

      {quotation ? (
        <>
          <p role="status" className="card border-emerald-300 bg-emerald-50 text-sm print:hidden">
            Your signed quotation has been sent. Keep a copy for your records.
          </p>
          <button className="btn-secondary print:hidden" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print or save as PDF</button>
          <QuotationDocument quote={quotation} />
        </>
      ) : (
        <>
          <RfqDocument rfq={rfq} />
          {view.closed_reason ? (
            <p className="card text-sm text-amber-800">{view.closed_reason}</p>
          ) : (
            <form onSubmit={submit} className="card space-y-5">
              <h2 className="font-semibold">Your quotation</h2>
              <div className="space-y-2">
                {rfq.items.map((item, i) => (
                  <label key={i} className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="flex-1">{item.description} — {item.quantity} {item.unit}</span>
                    <input className="input w-44" type="number" min="0.01" step="any" required placeholder={`Unit price (${rfq.currency})`}
                      aria-label={`Unit price for ${item.description}`} value={prices[i] ?? ''}
                      onChange={(e) => setPrices(prices.map((p, x) => (x === i ? e.target.value : p)))} />
                  </label>
                ))}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {field('gst_percent', 'GST (%)')}
                {field('delivery_days', 'Delivery time (days from order)')}
                {field('payment_days', 'Payment expected within (days)')}
                {field('advance_percent', 'Advance needed (%)')}
                {field('warranty_months', 'Warranty (months)')}
                {field('remarks', 'Remarks (optional)', 'text', false)}
              </div>
              {rfq.certifications.length > 0 && (
                <fieldset className="flex flex-wrap gap-4 text-sm">
                  <legend className="mb-2 font-medium">Certifications you hold</legend>
                  {rfq.certifications.map((c) => (
                    <label key={c} className="flex items-center gap-2">
                      <input type="checkbox" checked={certifications.includes(c)}
                        onChange={(e) => setCertifications(e.target.checked ? [...certifications, c] : certifications.filter((x) => x !== c))} />
                      {c}
                    </label>
                  ))}
                </fieldset>
              )}
              <p className="text-right font-semibold">Total with GST: {formatMoney(total, rfq.currency)}</p>

              <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
                <p className="font-semibold">Non-disclosure agreement</p>
                <p>{view.nda_text}</p>
                <label className="flex gap-2"><input type="checkbox" required checked={acceptNda} onChange={(e) => setAcceptNda(e.target.checked)} /> I accept the NDA.</label>
                <label className="flex gap-2"><input type="checkbox" required checked={acceptDeclaration} onChange={(e) => setAcceptDeclaration(e.target.checked)} /> {view.declaration_text}</label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {field('signer_name', 'Your full name', 'text')}
                {field('signer_title', 'Your designation', 'text')}
              </div>
              <SignaturePad onChange={setSignature} />
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
              <button className="btn-primary" disabled={busy}>Sign and submit quotation</button>
              <p className="text-xs text-slate-500">You cannot edit the quotation after submitting it.</p>
            </form>
          )}
        </>
      )}
    </div>
  );
};
