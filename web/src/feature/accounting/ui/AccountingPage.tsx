'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { useSession } from '@/shared/hooks/auth/useSession';

import { ACCOUNTING_TEXT } from '../constants/accounting-text';
import { useAccountingConnection } from '../hooks/useAccounting';

import { ConnectionPanel } from './ConnectionPanel';
import { ExchangePanel } from './ExchangePanel';
import { MappingsPanel } from './MappingsPanel';
import { PresetPanel } from './PresetPanel';
import { SyncItemsPanel } from './SyncItemsPanel';

export function AccountingPage() {
  const session = useSession();
  const { connection } = useAccountingConnection();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={ACCOUNTING_TEXT.TITLE} />
      <ConnectionPanel canEdit={session.isOwner} />
      {connection ? (
        <>
          <PresetPanel connection={connection} canEdit={session.isManager} />
          <SyncItemsPanel />
          <ExchangePanel connection={connection} />
          <MappingsPanel />
        </>
      ) : (
        <p className="text-sm text-muted">{ACCOUNTING_TEXT.NOT_SET}</p>
      )}
    </div>
  );
}
