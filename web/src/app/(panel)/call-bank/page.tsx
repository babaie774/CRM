import { Suspense } from 'react';

import { CallQueuePage } from '@/feature/call-bank/ui/CallQueuePage';

export default function CallQueueRoute() {
  return (
    <Suspense>
      <CallQueuePage />
    </Suspense>
  );
}
