import { Suspense } from 'react';

import { PaymentListPage } from '@/feature/invoices/ui/PaymentListPage';

export default function PaymentsRoute() {
  return (
    <Suspense>
      <PaymentListPage />
    </Suspense>
  );
}
