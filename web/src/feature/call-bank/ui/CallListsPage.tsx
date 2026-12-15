'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { CheckboxField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  CALL_BANK_PATHS,
  CALL_BANK_TEXT as TEXT,
  KIND_LABELS,
} from '../constants/call-bank-text';
import { useCallLists } from '../hooks/useCallLists';

import { linkClass, tableShellClass } from './call-bank-ui';
import { CallListForm } from './CallListForm';

/** The manager's list of call lists (27.01). */
export function CallListsPage() {
  const page = useCallLists();
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.LISTS_TITLE}
        actions={
          <span className="flex flex-wrap gap-2">
            <Link href={CALL_BANK_PATHS.team} className={linkClass}>
              {TEXT.TEAM_TITLE}
            </Link>
            <Button onClick={() => setIsCreating(true)}>{TEXT.NEW_LIST}</Button>
          </span>
        }
      />
      <CheckboxField
        label={TEXT.SHOW_ARCHIVED}
        checked={page.isArchivedToo}
        onChange={page.setIsArchivedToo}
      />
      <section className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && page.lists.length === 0 ? (
          <EmptyState text={TEXT.LISTS_EMPTY} />
        ) : null}
        {page.lists.length > 0 ? (
          <DataTable
            caption={TEXT.LISTS_TITLE}
            heads={[TEXT.LIST_NAME, TEXT.KIND, TEXT.ROUND, TEXT.CREATED]}
            rows={page.lists.map(list => ({
              key: list.id,
              cells: [
                <span key="name" className="flex items-center gap-2">
                  <Link
                    href={CALL_BANK_PATHS.listOf(list.id)}
                    className={linkClass}
                  >
                    {list.name}
                  </Link>
                  {list.isArchived ? (
                    <Chip label={TEXT.ARCHIVED_CHIP} tone="neutral" />
                  ) : null}
                </span>,
                KIND_LABELS[list.kind],
                formatNumber(list.round),
                formatDate(list.createdAt),
              ],
            }))}
          />
        ) : null}
      </section>
      <Modal
        title={TEXT.NEW_LIST}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <CallListForm
          isSaving={page.save.isBusy}
          error={page.save.error}
          onSubmit={input => page.save.run(input, () => setIsCreating(false))}
        />
      </Modal>
    </div>
  );
}
