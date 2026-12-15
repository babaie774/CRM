import { Suspense } from 'react';

import { InvoiceList } from '@/feature/invoices/ui/InvoiceList';

export default function InvoicesPage() {
  return (
    <Suspense>
      <InvoiceList />
    </Suspense>
  );
}
