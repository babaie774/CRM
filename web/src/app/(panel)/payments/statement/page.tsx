import { Suspense } from 'react';

import { StatementPage } from '@/feature/invoices/ui/StatementPage';

export default function StatementRoute() {
  return (
    <Suspense>
      <StatementPage />
    </Suspense>
  );
}
