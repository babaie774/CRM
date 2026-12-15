import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { localizedTitle } from '@/shared/i18n/locale-server';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await localizedTitle(COMMON_TEXT.TITLE_INVOICE_PAY),
    robots: { index: false, follow: false },
  };
}

export default function InvoicePayLayout({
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
