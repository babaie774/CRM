import { Suspense } from 'react';

import { ServiceJobsPage } from '@/feature/services/ui/ServiceJobsPage';

export default function Page() {
  return (
    <Suspense>
      <ServiceJobsPage />
    </Suspense>
  );
}
