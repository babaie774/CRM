import { Suspense } from 'react';

import { PortalCard } from '@/feature/portal/ui/PortalCard';
import { PortalInviteForm } from '@/feature/portal/ui/PortalInviteForm';

export default function PortalInvitePage() {
  return (
    <PortalCard>
      <Suspense>
        <PortalInviteForm />
      </Suspense>
    </PortalCard>
  );
}
