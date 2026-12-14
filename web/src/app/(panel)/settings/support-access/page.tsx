import { Suspense } from 'react';

import { SupportAccessPage } from '@/feature/subscription/ui/SupportAccessPage';

export default function SupportAccessRoute() {
  return (
    <Suspense>
      <SupportAccessPage />
    </Suspense>
  );
}
