import { Suspense } from 'react';

import { PayLinkResultView } from '@/feature/invoice-pay/ui/PayLinkResultView';

export default async function InvoicePayResultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <Suspense>
      <PayLinkResultView token={token} />
    </Suspense>
  );
}
