import { Suspense } from 'react';

import { AppointmentWeek } from '@/feature/appointments/ui/AppointmentWeek';

export default function AppointmentsPage() {
  return (
    <Suspense>
      <AppointmentWeek />
    </Suspense>
  );
}
