import { Suspense } from 'react';

import { TicketQueue } from '@/feature/tickets/ui/TicketQueue';

export default function TicketsPage() {
  return (
    <Suspense>
      <TicketQueue />
    </Suspense>
  );
}
