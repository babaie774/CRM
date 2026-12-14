import { Suspense } from 'react';

import { LeadList } from '@/feature/leads/ui/LeadList';

export default function LeadsPage() {
  return (
    <Suspense>
      <LeadList />
    </Suspense>
  );
}
