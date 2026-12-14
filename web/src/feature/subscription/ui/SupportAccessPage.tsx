'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_TONES,
} from '@/shared/constants/subscription-labels';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import { SUBSCRIPTION_TEXT as TEXT } from '../constants/subscription-text';
import type { SupportAccess } from '../hooks/types';
import { useSupportAccessPage } from '../hooks/useSupportAccessPage';

import { ErrorLine } from './subscription-ui';

type Page = ReturnType<typeof useSupportAccessPage>;

function Actions({ row, page }: { row: SupportAccess; page: Page }) {
  if (!page.isOwner) return TEXT.NO_VALUE;
  const run = (decision: 'approve' | 'deny' | 'revoke') =>
    page.decide.run({ id: row.id, decision });
  if (row.status === 'pending') {
    return (
      <div className="flex gap-2">
        <Button isBusy={page.decide.isBusy} onClick={() => run('approve')}>
          {TEXT.APPROVE}
        </Button>
        <Button
          variant="secondary"
          isBusy={page.decide.isBusy}
          onClick={() => run('deny')}
        >
          {TEXT.DENY}
        </Button>
      </div>
    );
  }
  return row.status === 'approved' ? (
    <Button
      variant="danger"
      isBusy={page.decide.isBusy}
      onClick={() => run('revoke')}
    >
      {TEXT.REVOKE}
    </Button>
  ) : (
    TEXT.NO_VALUE
  );
}

/** Support login with the owner's permission, and its log (29.06). */
export function SupportAccessPage() {
  const page = useSupportAccessPage();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SUPPORT_TITLE} />
      <p className="rounded-md border border-line bg-surface px-3 py-2 text-sm">
        {TEXT.SUPPORT_HINT}
      </p>
      <ErrorLine text={page.decide.error} />
      <div className="relative overflow-x-auto rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.SUPPORT_LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.SUPPORT_EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.SUPPORT_TITLE}
            heads={[
              TEXT.STAFF,
              TEXT.REASON,
              TEXT.HOURS,
              TEXT.STATUS,
              TEXT.REQUESTED,
              TEXT.EXPIRES,
              TEXT.ENTRIES,
              TEXT.LAST_ENTRY,
              TEXT.ACTIONS,
            ]}
            rows={page.rows.map(row => ({
              key: row.id,
              cells: [
                row.staffName ?? TEXT.NO_VALUE,
                <span key="reason" className="whitespace-normal">
                  {row.reason}
                </span>,
                TEXT.HOURS_VALUE(formatNumber(row.hours)),
                <Chip
                  key="status"
                  label={SUPPORT_STATUS_LABELS[row.status]}
                  tone={SUPPORT_STATUS_TONES[row.status]}
                />,
                formatDateTime(row.createdAt),
                formatDateTime(row.expiresAt),
                formatNumber(row.entryCount),
                formatDateTime(row.lastEnteredAt),
                <Actions key="actions" row={row} page={page} />,
              ],
            }))}
          />
        ) : null}
      </div>
      <Pagination
        page={page.page}
        limit={page.limit}
        total={page.total}
        onChange={page.setPage}
      />
    </div>
  );
}
