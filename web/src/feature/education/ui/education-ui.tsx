import type { ReactNode } from 'react';

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** A short label and value list used on the file and record pages. */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {items.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="whitespace-nowrap text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ErrorLine({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-sm text-danger">
      {text}
    </p>
  ) : null;
}

export const toNumber = (value: string, fallback = 0): number => {
  const parsed = Number(value);
  return value.trim() && !Number.isNaN(parsed) ? parsed : fallback;
};

export const lines = (text: string): string[] =>
  text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
