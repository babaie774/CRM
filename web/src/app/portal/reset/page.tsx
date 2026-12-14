import { Suspense } from 'react';

import { PortalCard } from '@/feature/portal/ui/PortalCard';
import { PortalResetForm } from '@/feature/portal/ui/PortalResetForm';

export default function PortalResetPage() {
  return (
    <PortalCard>
      <Suspense>
        <PortalResetForm />
      </Suspense>
    </PortalCard>
  );
}
