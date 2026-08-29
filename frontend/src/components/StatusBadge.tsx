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
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'analyzed'
  | 'needs_review'
  | 'needs-review'
  | 'failed'
  | 'not_started'
  | 'not-started'
  | 'in_progress'
  | 'in-progress'
  | 'ready_for_review'
  | 'ready-for-review'
  | 'meets'
  | 'partially_meets'
  | 'partially-meets'
  | 'does_not_meet'
  | 'does-not-meet'
  | 'unknown'
  | 'not_evaluated'
  | 'not-evaluated'
  | 'ready'
  | 'generating'
  | 'generated'
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'clarification_requested'
  | 'clarification-requested'
  | 'evidence-backed'
  | 'human-verified'
  | 'review-required'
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
      // Requirements importance
      case 'mandatory':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'high':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'medium':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'low':
        return 'bg-slate-100 text-slate-600 border-slate-200';

      // Project lifecycle & Report lifecycle
      case 'draft':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'active':
      case 'ready':
      case 'generated':
      case 'accepted':
      case 'human-verified':
      case 'evidence-backed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'under-review':
      case 'ready_for_review':
      case 'ready-for-review':
      case 'generating':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'completed':
        return 'bg-teal-50 text-teal-800 border-teal-200';

      // Vendor / Proposal status
      case 'no-proposal':
        return 'bg-amber-50/80 text-amber-800 border-amber-200/80';
      case 'submitted':
      case 'clarification_requested':
      case 'clarification-requested':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      case 'evaluated':
      case 'analyzed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';

      // Proposal processing lifecycle
      case 'uploaded':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      case 'queued':
      case 'pending':
      case 'review-required':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'processing':
      case 'in_progress':
      case 'in-progress':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'needs_review':
      case 'needs-review':
        return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'failed':
      case 'does_not_meet':
      case 'does-not-meet':
      case 'rejected':
        return 'bg-red-50 text-red-800 border-red-200';

      // Evaluation match statuses
      case 'not_started':
      case 'not-started':
      case 'not_evaluated':
      case 'not-evaluated':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'meets':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'partially_meets':
      case 'partially-meets':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'unknown':
        return 'bg-slate-100 text-slate-500 border-slate-300';

      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatLabel = (text: string) => {
    return text.replace(/_/g, ' ');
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
      {formatLabel(label)}
    </span>
  );
};
