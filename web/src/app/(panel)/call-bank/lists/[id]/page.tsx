import { Suspense } from 'react';

import { CallListPage } from '@/feature/call-bank/ui/CallListPage';

export default async function CallListRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense>
      <CallListPage id={id} />
    </Suspense>
  );
}
