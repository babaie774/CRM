import { Suspense } from 'react';

import { ClinicBookingsPage } from '@/feature/clinic/ui/ClinicBookingsPage';

export default function ClinicBookingsRoute() {
  return (
    <Suspense>
      <ClinicBookingsPage />
    </Suspense>
  );
}
