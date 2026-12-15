import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { localizedTitle } from '@/shared/i18n/locale-server';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await localizedTitle(COMMON_TEXT.TITLE_PORTAL),
    robots: { index: false, follow: false },
  };
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return children;
}
