import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { PurchaseOrderDocument, QuotationDocument, RfqDocument } from '../components/Documents';
import { rfqService } from '../services/rfqService';
import { Rfq } from '../types';

export const DocumentPage: React.FC = () => {
  const { rfqId = '', kind, supplierId } = useParams();
  const [rfq, setRfq] = useState<Rfq | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    rfqService.get(rfqId).then(setRfq).catch((e) => setError(e.message));
  }, [rfqId]);

  if (!rfq) return <p className="text-sm text-slate-500">{error || 'Loading…'}</p>;

  const order = rfq.purchase_order;
  const supplier = rfq.suppliers.find((s) => s.id === (kind === 'po' ? order?.supplier_id : supplierId));
  const quote = supplier?.quotation;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Link to={`/rfqs/${rfq.id}`} className="btn-secondary">Back</Link>
        <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print or save as PDF</button>
      </div>
      {kind === 'rfq' && <RfqDocument rfq={rfq} />}
      {kind === 'quotation' && quote && <QuotationDocument quote={quote} />}
      {kind === 'po' && order && quote && (
        <PurchaseOrderDocument number={order.number} date={order.created_at} approvedBy={order.approved_by} rfq={rfq} quote={quote} />
      )}
    </div>
  );
};
