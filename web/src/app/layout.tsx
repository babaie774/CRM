import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';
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
        <QueryProvider>
          <PanelShell>{children}</PanelShell>
        </QueryProvider>
      </body>
    </html>
  );
}
