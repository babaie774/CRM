import { Suspense } from 'react';

import { ClinicQueuePage } from '@/feature/clinic/ui/ClinicQueuePage';

export default function ClinicQueueRoute() {
  return (
    <Suspense>
      <ClinicQueuePage />
    </Suspense>
  );
}
