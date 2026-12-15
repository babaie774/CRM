import type { ReactNode } from 'react';

import type { AiEvidence } from '../hooks/types';

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export const tableShellClass =
  'relative overflow-x-auto rounded-lg border border-line bg-surface';

export function ErrorLine({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-sm text-danger">
      {text}
    </p>
  ) : null;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted">{children}</p>;
}

/** Facts or quotes as a compact list. */
export function EvidenceList({ items }: { items: AiEvidence[] }) {
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className="min-w-0 break-words">
          {item.label ? (
            <span className="text-muted">{`${item.label}: `}</span>
          ) : null}
          <span>{item.value}</span>
        </li>
      ))}
    </ul>
  );
}

export const textOf = (value: unknown): string =>
  typeof value === 'string' ? value : '';

export const numberOf = (value: unknown): number =>
  typeof value === 'number' ? value : 0;
