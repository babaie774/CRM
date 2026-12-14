import { Suspense } from 'react';

import { CallsPage } from '@/feature/calls/ui/CallsPage';

export default function CallsRoute() {
  return (
    <Suspense>
      <CallsPage />
    </Suspense>
  );
}
