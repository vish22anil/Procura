import React from 'react';
import { formatDate, formatMoney } from '../services/rfqService';
import { QuotationContent, RfqTerms } from '../types';

/** Printable versions of the standard procurement formats. */

const Sheet: React.FC<{ title: string; number: string; children: React.ReactNode }> = ({ title, number, children }) => (
  <article className="card mx-auto max-w-3xl space-y-4 text-sm print:border-0 print:shadow-none">
    <header className="flex justify-between border-b border-slate-300 pb-3">
      <h2 className="text-lg font-bold uppercase">{title}</h2>
      <span className="font-mono">{number}</span>
    </header>
    {children}
  </article>
);

const Details: React.FC<{ rows: [string, React.ReactNode][] }> = ({ rows }) => (
  <dl className="grid grid-cols-[10rem_1fr] gap-y-1">
    {rows.map(([label, value]) => (
      <React.Fragment key={label}>
        <dt className="text-slate-500">{label}</dt>
        <dd>{value}</dd>
      </React.Fragment>
    ))}
  </dl>
);

const Items: React.FC<{ lines: (RfqTerms['items'][number] & { unit_price?: number; amount?: number })[]; currency: string }> = ({ lines, currency }) => (
  <div className="overflow-x-auto">
  <table className="w-full border border-slate-300 text-xs sm:text-sm">
    <thead className="bg-slate-50">
      <tr>
        {['Part no.', 'Description', 'Quantity', 'Unit price', 'Amount'].map((h) => (
          <th key={h} className="border border-slate-300 px-2 py-1 text-left">{h}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {lines.map((line, i) => (
        <tr key={i}>
          {[
            line.part_number || '—',
            line.description,
            `${line.quantity} ${line.unit}`,
            line.unit_price ? formatMoney(line.unit_price, currency) : '',
            line.amount ? formatMoney(line.amount, currency) : '',
          ].map((cell, c) => <td key={c} className="border border-slate-300 px-2 py-1">{cell}</td>)}
        </tr>
      ))}
    </tbody>
  </table>
  </div>
);

export const RfqDocument: React.FC<{ rfq: RfqTerms }> = ({ rfq }) => (
  <Sheet title="Request for Quotation" number={rfq.number}>
    <Details rows={[
      ['Buyer', rfq.buyer_company],
      ['Contact', rfq.buyer_contact],
      ['Subject', rfq.title],
      ['Deliver to', rfq.delivery_location],
      ['Quote by', formatDate(rfq.quote_deadline)],
      ['Needed by', formatDate(rfq.required_by)],
      ['Payment terms', `${rfq.payment_days} days`],
      ['Warranty', `${rfq.warranty_months} months`],
      ['Certifications', rfq.certifications.join(', ') || 'None required'],
      ['Notes', rfq.notes || '—'],
    ]} />
    <Items lines={rfq.items} currency={rfq.currency} />
  </Sheet>
);

export const QuotationDocument: React.FC<{ quote: QuotationContent }> = ({ quote }) => (
  <Sheet title="Signed Quotation and NDA" number={quote.rfq_number}>
    <Details rows={[
      ['Supplier', quote.supplier_name],
      ['Delivery', `${quote.delivery_days} days from order`],
      ['Payment terms', `${quote.payment_days} days, ${quote.advance_percent}% advance`],
      ['Warranty', `${quote.warranty_months} months`],
      ['Certifications', quote.certifications.join(', ') || 'None'],
      ['Remarks', quote.remarks || '—'],
    ]} />
    <Items lines={quote.lines} currency={quote.currency} />
    <div className="text-right">
      <div>Subtotal: {formatMoney(quote.subtotal, quote.currency)}</div>
      <div>GST ({quote.gst_percent}%): {formatMoney(quote.gst_amount, quote.currency)}</div>
      <div className="font-bold">Total: {formatMoney(quote.total, quote.currency)}</div>
    </div>
    <section>
      <h3 className="font-semibold">Non-disclosure agreement</h3>
      <p>{quote.nda_text}</p>
    </section>
    <p>{quote.declaration_text}</p>
    <footer>
      <img src={quote.signature} alt={`Signature of ${quote.signer_name}`} className="h-20 border-b border-slate-400" />
      <p>{quote.signer_name}, {quote.signer_title}</p>
      <p className="text-slate-500">Signed on {new Date(quote.signed_at).toLocaleString('en-IN')}</p>
      <p className="break-all font-mono text-xs text-slate-400">Fingerprint: {quote.content_hash}</p>
    </footer>
  </Sheet>
);

export const PurchaseOrderDocument: React.FC<{
  number: string;
  date: string;
  approvedBy: string;
  rfq: RfqTerms;
  quote: QuotationContent;
}> = ({ number, date, approvedBy, rfq, quote }) => (
  <Sheet title="Purchase Order" number={number}>
    <Details rows={[
      ['Date', formatDate(date)],
      ['Buyer', rfq.buyer_company],
      ['Supplier', quote.supplier_name],
      ['Reference', `${rfq.number}, quotation signed ${formatDate(quote.signed_at)}`],
      ['Deliver to', rfq.delivery_location],
      ['Delivery', `${quote.delivery_days} days from the order date`],
      ['Payment terms', `${quote.payment_days} days, ${quote.advance_percent}% advance`],
      ['Warranty', `${quote.warranty_months} months`],
    ]} />
    <Items lines={quote.lines} currency={quote.currency} />
    <div className="text-right">
      <div>GST ({quote.gst_percent}%): {formatMoney(quote.gst_amount, quote.currency)}</div>
      <div className="font-bold">Order total: {formatMoney(quote.total, quote.currency)}</div>
    </div>
    <p>Approved by: {approvedBy}</p>
    <p className="pt-8">Authorised signatory: ______________________</p>
  </Sheet>
);
