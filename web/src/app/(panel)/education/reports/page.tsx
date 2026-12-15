import { Suspense } from 'react';

import { DailyReportsPage } from '@/feature/education/ui/DailyReportsPage';

export default function DailyReportsRoute() {
  return (
    <Suspense>
      <DailyReportsPage />
    </Suspense>
  );
}
