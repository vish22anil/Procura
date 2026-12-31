import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { rfqService } from '../services/rfqService';
import { Task } from '../types';

const STYLES: Record<Task['kind'], { label: string; className: string }> = {
  approve: { label: 'Needs your decision', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  overdue: { label: 'Overdue', className: 'bg-red-50 text-red-800 border-red-200' },
  waiting: { label: 'Waiting for suppliers', className: 'bg-amber-50 text-amber-800 border-amber-200' },
};

export const DashboardPage: React.FC = () => {
  const { officer } = useAuth();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    rfqService.tasks().then(setTasks).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Hello, {officer?.name}</h2>
          <p className="text-sm text-slate-500">Here is what needs your attention.</p>
        </div>
        <Link to="/rfqs/new" className="btn-primary">
          <Plus className="h-4 w-4" /> New enquiry (RFQ)
        </Link>
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {tasks?.length === 0 && (
        <div className="card text-sm text-slate-500">
          Nothing is pending. Create an enquiry to ask your suppliers for quotations.
        </div>
      )}
      <div className="space-y-3">
        {tasks?.map((task) => (
          <Link key={task.rfq_id} to={`/rfqs/${task.rfq_id}`} className="card flex items-center gap-4 hover:border-emerald-400">
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STYLES[task.kind].className}`}>
              {STYLES[task.kind].label}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{task.title}</div>
              <div className="text-xs text-slate-500">{task.number} · {task.text}</div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
};
