import { Suspense } from 'react';

import { CommissionsPage } from '@/feature/sales-growth/ui/CommissionsPage';

export default function CommissionsRoute() {
  return (
    <Suspense>
      <CommissionsPage />
    </Suspense>
  );
}
