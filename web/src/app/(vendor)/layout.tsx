import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { localizedTitle } from '@/shared/i18n/locale-server';

import { VendorShell } from '@/feature/vendor/ui/VendorShell';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await localizedTitle(COMMON_TEXT.TITLE_VENDOR),
    robots: { index: false, follow: false },
  };
}

export default function VendorLayout({ children }: { children: ReactNode }) {
  return <VendorShell>{children}</VendorShell>;
}
