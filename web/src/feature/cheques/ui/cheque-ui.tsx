import type { ReactNode } from 'react';

import { Chip } from '@/shared/components/base/Chip';

import { STATUS_LABELS, STATUS_TONES } from '../constants/cheque-text';
import type { ChequeStatus } from '../hooks/types';

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export const buttonLinkClass =
  'inline-flex min-h-9 items-center rounded-md bg-sidebar px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-accent';

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}

export function StatusChip({ status }: { status: ChequeStatus }) {
  return <Chip label={STATUS_LABELS[status]} tone={STATUS_TONES[status]} />;
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="whitespace-nowrap text-muted">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Due dates are plain dates (YYYY-MM-DD), so a string compare is enough. */
export const isOverdue = (dueDate: string, today: string) => dueDate < today;
