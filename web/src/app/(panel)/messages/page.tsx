import { Suspense } from 'react';

import { MessagesPage } from '@/feature/messages/ui/MessagesPage';

export default function MessagesRoute() {
  return (
    <Suspense>
      <MessagesPage />
    </Suspense>
  );
}
