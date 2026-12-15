import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { ClientErrorReporter } from '@/feature/monitoring/ui/ClientErrorReporter';
import { OfflineWorker } from '@/feature/offline/ui/OfflineWorker';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { isRightToLeft } from '@/shared/i18n/locale-state';
import {
  localizedTitle,
  readLocaleSettings,
} from '@/shared/i18n/locale-server';
import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import { QueryProvider } from '@/shared/providers/QueryProvider';

import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await localizedTitle(COMMON_TEXT.TITLE_APP),
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await readLocaleSettings();
  return (
    <html
      lang={settings.locale}
      dir={isRightToLeft(settings.locale) ? 'rtl' : 'ltr'}
    >
      <body>
        <LocaleProvider settings={settings}>
          <QueryProvider>
            <ClientErrorReporter />
            <OfflineWorker />
            {children}
          </QueryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
