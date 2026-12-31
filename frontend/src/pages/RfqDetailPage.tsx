import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, Copy, FileText, Mail, ShieldCheck } from 'lucide-react';
import { formatDate, formatMoney, quoteLink, rfqService } from '../services/rfqService';
import { Rfq, RfqSupplier } from '../types';

const STEPS = ['Created', 'Send links', 'Receive quotations', 'Compare', 'Order placed'];
const SUPPLIER_STATUS = { waiting: 'Not opened', opened: 'Opened', signed: 'Signed' };

export const RfqDetailPage: React.FC = () => {
  const { rfqId = '' } = useParams();
  const location = useLocation();
  const [rfq, setRfq] = useState<Rfq | null>(null);
  // Links are only known right after creation or renewal; the server keeps just their hashes.
  const [links, setLinks] = useState<Record<string, string>>(location.state?.links ?? {});
  const [chosen, setChosen] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    rfqService.get(rfqId).then(setRfq).catch((e) => setError(e.message));
  }, [rfqId]);

  if (!rfq) return <p className="text-sm text-slate-500">{error || 'Loading…'}</p>;

  const signed = rfq.suppliers.filter((s) => s.quotation);
  const step = rfq.purchase_order ? 4 : signed.length === rfq.suppliers.length ? 3 : signed.length ? 2 : 1;

  const run = async (action: () => Promise<void>) => {
    setError('');
    setMessage('');
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const renew = (s: RfqSupplier) =>
    run(async () => {
      const { token } = await rfqService.renewLink(rfq.id, s.id);
      setLinks((current) => ({ ...current, [s.email]: token }));
    });

  const copy = (token: string) =>
    run(async () => {
      await navigator.clipboard.writeText(quoteLink(token));
      setMessage('Link copied.');
    });

  const mailto = (s: RfqSupplier, token: string) =>
    `mailto:${s.email}?subject=${encodeURIComponent(`Enquiry ${rfq.number}: ${rfq.title}`)}&body=${encodeURIComponent(
      `Dear ${s.name},\n\nPlease send your quotation by ${formatDate(rfq.quote_deadline)} using this link:\n${quoteLink(token)}\n\nRegards,\n${rfq.buyer_company}`
    )}`;

  const approve = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => setRfq(await rfqService.approve(rfq.id, chosen, reason)));
  };

  const verify = () =>
    run(async () => {
      const result = await rfqService.verifyAudit(rfq.project_id);
      if (result.intact) setMessage(`Audit log is intact (${result.checked} entries checked).`);
      else setError(`Audit log was changed at entry ${result.broken_at}.`);
    });

  const rows: [string, (s: RfqSupplier) => React.ReactNode][] = [
    ...rfq.items.map((item, i): [string, (s: RfqSupplier) => React.ReactNode] => [
      `${item.description} (${item.quantity} ${item.unit}) – unit price`,
      (s) => formatMoney(s.quotation!.lines[i].unit_price, rfq.currency),
    ]),
    ['GST', (s) => `${s.quotation!.gst_percent}%`],
    ['Total with GST', (s) => (
      <span className={s.quotation!.is_lowest ? 'font-bold text-procura-800' : 'font-semibold'}>
        {formatMoney(s.quotation!.total, rfq.currency)}
        {s.quotation!.is_lowest && ' · Lowest'}
      </span>
    )],
    ['Delivery', (s) => `${s.quotation!.delivery_days} days`],
    ['Payment', (s) => `${s.quotation!.payment_days} days, ${s.quotation!.advance_percent}% advance`],
    ['Warranty', (s) => `${s.quotation!.warranty_months} months`],
    ['Certifications', (s) => s.quotation!.certifications.join(', ') || 'None'],
    ['Remarks', (s) => s.quotation!.remarks || '—'],
    ['Check these', (s) =>
      s.quotation!.flags.length ? (
        <ul className="list-disc space-y-1 pl-4 text-amber-800">
          {s.quotation!.flags.map((f) => <li key={f}>{f}</li>)}
        </ul>
      ) : (
        <span className="text-procura-800">Meets your terms</span>
      )],
    ['Signed document', (s) => (
      <>
        <Link className="text-procura-800 underline" to={`/rfqs/${rfq.id}/documents/quotation/${s.id}`}>View</Link>
        {!s.quotation!.unchanged && <div className="font-semibold text-red-700">Changed after signing</div>}
      </>
    )],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{rfq.title}</h2>
          <p className="text-sm text-slate-500">
            {rfq.number} · Quotations due {formatDate(rfq.quote_deadline)} · Needed by {formatDate(rfq.required_by)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/rfqs/${rfq.id}/documents/rfq`} className="btn-secondary"><FileText className="h-4 w-4" /> RFQ document</Link>
          <button className="btn-secondary" onClick={verify}><ShieldCheck className="h-4 w-4" /> Verify audit log</button>
        </div>
      </div>

      <ol className="flex flex-wrap gap-2 text-xs">
        {STEPS.map((label, i) => (
          <li key={label} className={`flex items-center gap-1 rounded-full border px-3 py-1 ${i <= step ? 'border-procura-300 bg-procura-50 text-procura-900' : 'border-slate-200 text-slate-400'}`}>
            {i <= step && <Check className="h-3 w-3" />} {label}
          </li>
        ))}
      </ol>

      {message && <p role="status" className="text-sm text-procura-800">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {rfq.purchase_order && (
        <div className="card border-procura-300 bg-procura-50 text-sm">
          <p className="font-semibold">
            {rfq.purchase_order.number} approved for {rfq.suppliers.find((s) => s.id === rfq.purchase_order!.supplier_id)?.name}
          </p>
          <p className="text-slate-600">{rfq.purchase_order.justification} — {rfq.purchase_order.approved_by}</p>
          <Link className="mt-2 inline-block text-procura-800 underline" to={`/rfqs/${rfq.id}/documents/po`}>Open purchase order</Link>
        </div>
      )}

      <section className="card space-y-3">
        <h3 className="font-semibold">Suppliers</h3>
        {Object.keys(links).length > 0 && (
          <p className="text-xs text-amber-800">Send these links now. For safety they are not shown again after you leave this page.</p>
        )}
        {rfq.suppliers.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-sm">
            <div className="min-w-[12rem] flex-1">
              <div className="font-medium">{s.name}</div>
              <div className="text-xs text-slate-500">{s.email}</div>
            </div>
            <span className="text-xs font-semibold text-slate-600">{SUPPLIER_STATUS[s.status]}</span>
            {links[s.email] ? (
              <>
                <input readOnly aria-label={`Link for ${s.name}`} className="input w-64" value={quoteLink(links[s.email])} onFocus={(e) => e.target.select()} />
                <button className="btn-secondary" onClick={() => copy(links[s.email])}><Copy className="h-4 w-4" /> Copy</button>
                <a className="btn-secondary" href={mailto(s, links[s.email])}><Mail className="h-4 w-4" /> Email</a>
              </>
            ) : (
              !s.quotation && !rfq.purchase_order && <button className="btn-secondary" onClick={() => renew(s)}>New link</button>
            )}
          </div>
        ))}
      </section>

      {signed.length > 0 && (
        <section className="card overflow-x-auto">
          <h3 className="mb-3 font-semibold">Comparison</h3>
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th />
                {signed.map((s) => <th key={s.id} className="px-3 py-2 text-left">{s.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, render], i) => (
                <tr key={i} className="border-t border-slate-100 align-top">
                  <th className="py-2 pr-3 text-left text-xs font-semibold text-slate-500">{label}</th>
                  {signed.map((s) => <td key={s.id} className="px-3 py-2">{render(s)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {signed.length > 0 && !rfq.purchase_order && (
        <form onSubmit={approve} className="card space-y-3">
          <h3 className="font-semibold">Your decision</h3>
          <p className="text-xs text-slate-500">The system only highlights differences. You choose the supplier.</p>
          <select aria-label="Supplier" required className="input" value={chosen} onChange={(e) => setChosen(e.target.value)}>
            <option value="">Choose a supplier</option>
            {signed.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <textarea aria-label="Reason" required minLength={5} className="input" placeholder="Why this supplier? This is saved in the audit log." value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="btn-primary">Approve and create purchase order</button>
        </form>
      )}
    </div>
  );
};
