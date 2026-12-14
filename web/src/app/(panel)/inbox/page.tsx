import { Suspense } from 'react';

import { InboxPage } from '@/feature/inbox/ui/InboxPage';

export default function Page() {
  return (
    <Suspense>
      <InboxPage />
    </Suspense>
  );
}
