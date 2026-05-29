import type { Priority } from '../types';

export interface PriorityConfig {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotClass: string;
}

export const PRIORITY_CONFIG: Record<Priority, PriorityConfig> = {
  low: {
    label: 'Low',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-600',
    borderClass: 'border-slate-200',
    dotClass: 'bg-slate-400',
  },
  medium: {
    label: 'Medium',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-600',
    borderClass: 'border-blue-200',
    dotClass: 'bg-blue-400',
  },
  high: {
    label: 'High',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-600',
    borderClass: 'border-orange-200',
    dotClass: 'bg-orange-400',
  },
  urgent: {
    label: 'Urgent',
    bgClass: 'bg-red-50',
    textClass: 'text-red-600',
    borderClass: 'border-red-200',
    dotClass: 'bg-red-500',
  },
};

export const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
