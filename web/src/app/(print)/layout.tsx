import type { ReactNode } from 'react';

export default function PrintLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-4xl p-4 print:p-0">{children}</main>
  );
}
