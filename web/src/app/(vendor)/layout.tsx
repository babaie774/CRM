import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { VendorShell } from '@/feature/vendor/ui/VendorShell';

export const metadata: Metadata = {
  title: 'پنل فروشنده',
  robots: { index: false, follow: false },
};

export default function VendorLayout({ children }: { children: ReactNode }) {
  return <VendorShell>{children}</VendorShell>;
}
