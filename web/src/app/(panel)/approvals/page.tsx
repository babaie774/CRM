import { Suspense } from 'react';

import { ApprovalsPage } from '@/feature/extensibility/ui/ApprovalsPage';

export default function ApprovalsRoute() {
  return (
    <Suspense>
      <ApprovalsPage />
    </Suspense>
  );
}
