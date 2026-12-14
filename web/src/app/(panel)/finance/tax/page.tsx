import { Suspense } from 'react';

import { TaxPage } from '@/feature/finance/ui/TaxPage';

export default function TaxRoute() {
  return (
    <Suspense>
      <TaxPage />
    </Suspense>
  );
}
