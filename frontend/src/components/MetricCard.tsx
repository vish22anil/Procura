import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  isPlaceholder?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  description,
  icon,
  isPlaceholder = false,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 line-clamp-1">
          {label}
        </span>
        {icon && (
          <div className="rounded-lg bg-slate-50 p-2 border border-slate-100 text-slate-600">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-xl font-bold font-mono text-slate-900">
          {value}
        </span>
        {isPlaceholder && (
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
            Unset
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1.5 text-[11px] text-slate-400 line-clamp-1">
          {description}
        </p>
      )}
    </div>
  );
};
