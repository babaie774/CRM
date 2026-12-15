import type { ReactNode } from 'react';

import { LiveCallBanner } from '@/feature/calls/ui/LiveCallBanner';
import { PageGuide } from '@/feature/getting-started/ui/PageGuide';
import { OfflineBanner } from '@/feature/offline/ui/OfflineBanner';
import { LocaleSync } from '@/feature/localization/ui/LocaleSync';
import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';
import { NotificationBell } from '@/feature/notifications/ui/NotificationBell';
import { GlobalSearch } from '@/feature/search/ui/GlobalSearch';
import { TwoFactorBanner } from '@/feature/security/ui/TwoFactorBanner';
import { KeyboardShortcuts } from '@/feature/shortcuts/ui/KeyboardShortcuts';
import { SupportChatButton } from '@/feature/support-chat/ui/SupportChatButton';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <PanelShell
      search={
        <div className="flex items-center gap-3">
          <GlobalSearch />
          <NotificationBell />
        </div>
      }
      alerts={
        <>
          <OfflineBanner />
          <TwoFactorBanner />
          <KeyboardShortcuts />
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
