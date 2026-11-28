import type { AccentTone } from '@/config/taxonomy';

export const TONE_CLASSES: Record<
  AccentTone,
  {
    badge: string;
    borderHover: string;
    iconBg: string;
    dot: string;
  }
> = {
  indigo: {
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60',
    borderHover: 'hover:border-indigo-300 dark:hover:border-indigo-700',
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    dot: 'bg-indigo-500',
  },
  teal: {
    badge:
      'bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/60',
    borderHover: 'hover:border-teal-300 dark:hover:border-teal-700',
    iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-950/70 dark:text-teal-400',
    dot: 'bg-teal-500',
  },
  rose: {
    badge:
      'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
    borderHover: 'hover:border-rose-300 dark:hover:border-rose-700',
    iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
  amber: {
    badge:
      'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    borderHover: 'hover:border-amber-300 dark:hover:border-amber-700',
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  sky: {
    badge:
      'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
    borderHover: 'hover:border-sky-300 dark:hover:border-sky-700',
    iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
    dot: 'bg-sky-500',
  },
};
