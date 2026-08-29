import React from 'react';

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: React.ReactNode;
  footerNote?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
  footerNote,
}) => {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
      <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-4 border border-slate-200">
        <Icon className="h-6 w-6 text-slate-600" />
      </div>

      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
        {description}
      </p>

      {action && <div className="mt-6 flex justify-center">{action}</div>}

      {footerNote && (
        <div className="mt-8 pt-4 border-t border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium">
            {footerNote}
          </span>
        </div>
      )}
    </div>
  );
};
