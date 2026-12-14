import type { ReactNode } from 'react';

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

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

export function Tabs({
  items,
  value,
  onChange,
}: {
  items: [string, string][];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2 border-b border-line">
      {items.map(([key, label]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`min-h-9 border-b-2 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-accent ${
            value === key
              ? 'border-accent text-ink'
              : 'border-transparent text-muted'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** datetime-local value to an ISO time, or undefined when empty. */
export const toIso = (value: string): string | undefined =>
  value ? new Date(value).toISOString() : undefined;

/** An ISO time as a datetime-local value. */
export const toLocalInput = (iso: string): string => {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};
