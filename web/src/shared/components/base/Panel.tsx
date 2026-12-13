import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  children: ReactNode;
}

/** A white bordered panel with a header band (the CRM design system). */
export function Panel({ title, children }: PanelProps) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-3 text-sm font-bold whitespace-nowrap text-ink">
        {title}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
}
