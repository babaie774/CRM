'use client';

import { useRouter } from 'next/navigation';

import { PageHeader } from '@/shared/components/base/PageHeader';

import { DEAL_PATHS, DEAL_TEXT as TEXT } from '../constants/deal-list-text';

import { DealEditor } from './DealEditor';

export function NewDealPage() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.NEW} />
      <DealEditor
        initial={null}
        onSaved={id => router.push(DEAL_PATHS.one(id))}
      />
    </div>
  );
}
