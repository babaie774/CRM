import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { QueryProvider } from '@/shared/providers/QueryProvider';

import './globals.css';

export const metadata: Metadata = {
  title: 'سی‌آر‌ام',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
