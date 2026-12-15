import type { ReactNode } from 'react';

import { LiveCallBanner } from '@/feature/calls/ui/LiveCallBanner';
import { PageGuide } from '@/feature/getting-started/ui/PageGuide';
import { OfflineBanner } from '@/feature/offline/ui/OfflineBanner';
import { LocaleSync } from '@/feature/localization/ui/LocaleSync';
import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';
import { GlobalSearch } from '@/feature/search/ui/GlobalSearch';
import { SupportChatButton } from '@/feature/support-chat/ui/SupportChatButton';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <PanelShell
      search={<GlobalSearch />}
      alerts={
        <>
          <OfflineBanner />
          <LiveCallBanner />
          <PageGuide />
          <SupportChatButton />
        </>
      }
    >
      <LocaleSync />
      {children}
    </PanelShell>
  );
}
