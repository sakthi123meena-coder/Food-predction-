import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import type { FreshnessStatus } from '../types';

interface StatusBadgeProps {
  status: FreshnessStatus;
  label?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, label, size = 'sm' }: StatusBadgeProps) {
  const sizeClass =
    size === 'md'
      ? 'px-3.5 py-1.5 text-sm gap-1.5'
      : 'px-2.5 py-1 text-xs gap-1';
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  if (status === 'Fresh') {
    return (
      <span
        className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap shrink-0 bg-status-fresh-bg text-on-status-fresh-bg ${sizeClass}`}
      >
        <CheckCircle2 className={iconSize} aria-hidden="true" />
        <span>{label ?? 'Fresh'}</span>
      </span>
    );
  }

  if (status === 'Use Soon') {
    return (
      <span
        className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap shrink-0 bg-status-warning-bg text-on-status-warning-bg ${sizeClass}`}
      >
        <Clock className={iconSize} aria-hidden="true" />
        <span>{label ?? 'Use Soon'}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap shrink-0 bg-status-risk-bg text-on-status-risk-bg ${sizeClass}`}
    >
      <AlertTriangle className={iconSize} aria-hidden="true" />
      <span>{label ?? 'High Risk'}</span>
    </span>
  );
}
