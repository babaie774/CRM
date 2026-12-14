import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'فرم تماس',
  robots: { index: false, follow: false },
};

export default function PublicFormLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <div className="relative rounded-lg border border-line bg-surface p-4">
        {children}
      </div>
    </main>
  );
}
