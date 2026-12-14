'use client';

import { useRouter } from 'next/navigation';

import { PageHeader } from '@/shared/components/base/PageHeader';

import { FINANCE_PATHS, FINANCE_TEXT as TEXT } from '../constants/finance-text';

import { ContractForm } from './ContractForm';

export function NewContractPage() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.NEW_CONTRACT} />
      <ContractForm
        initial={null}
        onSaved={contract => router.push(FINANCE_PATHS.contract(contract.id))}
      />
    </div>
  );
}
