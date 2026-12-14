import { Suspense } from 'react';

import { SalesInsightsPage } from '@/feature/sales-insights/ui/SalesInsightsPage';

export default function SalesReportsRoute() {
  return (
    <Suspense>
      <SalesInsightsPage />
    </Suspense>
  );
}
