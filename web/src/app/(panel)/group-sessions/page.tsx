import { Suspense } from 'react';

import { GroupSessionsPage } from '@/feature/services/ui/GroupSessionsPage';

export default function Page() {
  return (
    <Suspense>
      <GroupSessionsPage />
    </Suspense>
  );
}
