import React from 'react';

type BadgeType =
  | 'draft'
  | 'active'
  | 'under-review'
  | 'completed'
  | 'archived'
  | 'mandatory'
  | 'high'
  | 'medium'
  | 'low'
  | 'no-proposal'
  | 'submitted'
  | 'evaluated'
  | 'default';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeType;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant,
  size = 'md',
}) => {
  const normalizedVariant: BadgeType =
    variant ||
    (label.toLowerCase().replace(/\s+/g, '-') as BadgeType) ||
    'default';

  const getStyles = (type: BadgeType) => {
    switch (type) {
      case 'mandatory':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'high':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'medium':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'low':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'draft':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'active':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'under-review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'completed':
        return 'bg-teal-50 text-teal-800 border-teal-200';
      case 'no-proposal':
        return 'bg-amber-50/80 text-amber-800 border-amber-200/80';
      case 'submitted':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      case 'evaluated':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-[10px] font-semibold'
      : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center rounded-md border tracking-wide uppercase font-mono ${sizeClasses} ${getStyles(
        normalizedVariant
      )}`}
    >
      {label}
    </span>
  );
};
