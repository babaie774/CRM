import { Suspense } from 'react';

import { ReportsPage } from '@/feature/reports/ui/ReportsPage';

export default function ReportsRoute() {
  return (
    <Suspense>
      <ReportsPage />
    </Suspense>
  );
}
