import { Suspense } from 'react';

import { DiscountCodesPage } from '@/feature/sales-growth/ui/DiscountCodesPage';

export default function DiscountCodesRoute() {
  return (
    <Suspense>
      <DiscountCodesPage />
    </Suspense>
  );
}
