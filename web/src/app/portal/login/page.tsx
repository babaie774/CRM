import { Suspense } from 'react';

import { PortalCard } from '@/feature/portal/ui/PortalCard';
import { PortalLoginForm } from '@/feature/portal/ui/PortalLoginForm';

export default function PortalLoginPage() {
  return (
    <PortalCard>
      <Suspense>
        <PortalLoginForm />
      </Suspense>
    </PortalCard>
  );
}
