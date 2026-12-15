import { Suspense } from 'react';

import { RecordListPage } from '@/feature/extensibility/ui/RecordListPage';

export default async function RecordListRoute({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return (
    <Suspense>
      <RecordListPage typeKey={key} />
    </Suspense>
  );
}
