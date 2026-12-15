import { Suspense } from 'react';

import { PayResultView } from '@/feature/billing-pay/ui/PayResultView';

export default async function PayResultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <Suspense>
      <PayResultView token={token} />
    </Suspense>
  );
}
