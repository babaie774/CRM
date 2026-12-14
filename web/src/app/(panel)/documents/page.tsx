import { Suspense } from 'react';

import { DocumentRequestsPage } from '@/feature/services/ui/DocumentRequestsPage';

export default function Page() {
  return (
    <Suspense>
      <DocumentRequestsPage />
    </Suspense>
  );
}
