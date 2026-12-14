import { Suspense } from 'react';

import { BookingsPage } from '@/feature/extensibility/ui/BookingsPage';

export default function BookingsRoute() {
  return (
    <Suspense>
      <BookingsPage />
    </Suspense>
  );
}
