import { Suspense } from 'react';

import { VendorSupportPage } from '@/feature/vendor/ui/VendorSupportPage';

export default function VendorSupportRoute() {
  return (
    <Suspense>
      <VendorSupportPage />
    </Suspense>
  );
}
