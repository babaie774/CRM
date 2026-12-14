import { Suspense } from 'react';

import { ContractList } from '@/feature/finance/ui/ContractList';

export default function ContractsRoute() {
  return (
    <Suspense>
      <ContractList />
    </Suspense>
  );
}
