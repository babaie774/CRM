import { Suspense } from 'react';

import { PublicLeadFormView } from '@/feature/lead-forms/ui/PublicLeadFormView';

export default async function PublicLeadFormPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <Suspense>
      <PublicLeadFormView token={token} />
    </Suspense>
  );
}
