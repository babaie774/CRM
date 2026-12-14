import { Suspense } from 'react';

import { ChequeList } from '@/feature/cheques/ui/ChequeList';

export default function ChequesRoute() {
  return (
    <Suspense>
      <ChequeList />
    </Suspense>
  );
}
