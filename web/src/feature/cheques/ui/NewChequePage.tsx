'use client';

import { useRouter } from 'next/navigation';

import { PageHeader } from '@/shared/components/base/PageHeader';

import { CHEQUE_PATHS, CHEQUE_TEXT as TEXT } from '../constants/cheque-text';

import { ChequeForm } from './ChequeForm';

export function NewChequePage() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.NEW} />
      <ChequeForm
        initial={null}
        onSaved={cheque => router.push(CHEQUE_PATHS.one(cheque.id))}
      />
    </div>
  );
}
