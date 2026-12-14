import type { ReactNode } from 'react';

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export const buttonLinkClass =
  'inline-flex min-h-9 items-center rounded-md bg-sidebar px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-accent';

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}

export function ErrorLine({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-sm text-danger">
      {text}
    </p>
  ) : null;
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="whitespace-nowrap text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A bordered box for one repeated row of an editor (a field, a step, a block). */
export function RowBox({
  children,
  onRemove,
  removeLabel,
}: {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-line p-3">
      {children}
      {onRemove ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onRemove}
            className="min-h-6 text-sm text-danger hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {removeLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
