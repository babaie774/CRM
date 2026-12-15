import { Suspense } from 'react';

import { CustomersPage } from '@/feature/vendor/ui/CustomersPage';

export default function VendorCustomersRoute() {
  return (
    <Suspense>
      <CustomersPage />
    </Suspense>
  );
}
