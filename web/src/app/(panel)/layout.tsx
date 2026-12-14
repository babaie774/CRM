import type { ReactNode } from 'react';

import { LiveCallBanner } from '@/feature/calls/ui/LiveCallBanner';
import { LocaleSync } from '@/feature/localization/ui/LocaleSync';
import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';
import { GlobalSearch } from '@/feature/search/ui/GlobalSearch';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <PanelShell search={<GlobalSearch />} alerts={<LiveCallBanner />}>
      <LocaleSync />
      {children}
    </PanelShell>
  );
}
