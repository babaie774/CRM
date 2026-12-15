import { Suspense } from 'react';

import { DealListPage } from '@/feature/deal-list/ui/DealListPage';

export default function DealsRoute() {
  return (
    <Suspense>
      <DealListPage />
    </Suspense>
  );
}
