import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { formatDate, rfqService } from '../services/rfqService';
import { Rfq } from '../types';

const STATUS = { waiting: 'Waiting', comparing: 'Ready to compare', ordered: 'Order placed' };

export const RfqListPage: React.FC = () => {
  const [rfqs, setRfqs] = useState<Rfq[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    rfqService.list().then(setRfqs).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-4">
      <Link to="/rfqs/new" className="btn-primary">
        <Plus className="h-4 w-4" /> New enquiry (RFQ)
      </Link>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {rfqs?.length === 0 && <div className="card text-sm text-slate-500">No enquiries yet.</div>}
      {!!rfqs?.length && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                {['Number', 'Title', 'Category', 'Quote by', 'Received', 'Status'].map((h) => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rfqs.map((rfq) => (
                <tr key={rfq.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-semibold text-emerald-800 hover:underline" to={`/rfqs/${rfq.id}`}>
                      {rfq.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{rfq.title}</td>
                  <td className="px-4 py-3">{rfq.category}</td>
                  <td className="px-4 py-3">{formatDate(rfq.quote_deadline)}</td>
                  <td className="px-4 py-3">
                    {rfq.suppliers.filter((s) => s.quotation).length} of {rfq.suppliers.length}
                  </td>
                  <td className="px-4 py-3">{STATUS[rfq.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
