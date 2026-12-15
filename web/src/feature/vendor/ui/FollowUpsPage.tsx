'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  DESK_TEXT as TEXT,
  FOLLOW_UP_REASON_LABELS,
  FOLLOW_UP_STATUS_LABELS,
} from '../constants/desk-text';
import { VENDOR_PATHS } from '../constants/vendor-text';
import type { FollowUpStatus } from '../hooks/types';
import { useFollowUps } from '../hooks/useFollowUps';

import { ErrorLine, linkClass, Note, tableShellClass } from './vendor-ui';

const statusOptions = () =>
  Object.entries(FOLLOW_UP_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

/** Customers whose use dropped or stopped (29.05). */
export function FollowUpsPage() {
  const page = useFollowUps();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.FOLLOW_UPS} />
      <Note>{TEXT.FOLLOW_UPS_HINT}</Note>
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={statusOptions()}
          value={page.status}
          onChange={event =>
            page.setStatus(event.target.value as FollowUpStatus | '')
          }
        />
      </div>
      <ErrorLine text={page.doneError} />
      <div className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.FOLLOW_UPS_EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.FOLLOW_UPS}
            heads={[
              TEXT.CUSTOMER,
              TEXT.REASON,
              TEXT.ACTIVE_USERS,
              TEXT.CREATED,
              TEXT.STATUS,
            ]}
            rows={page.rows.map(row => ({
              key: row.id,
              cells: [
                <Link
                  key="name"
                  href={VENDOR_PATHS.customer(row.tenantId)}
                  className={linkClass}
                >
                  {row.tenantName ?? row.tenantId}
                </Link>,
                FOLLOW_UP_REASON_LABELS[row.reason],
                `${String(row.activeUsers)} / ${String(row.previousActiveUsers)}`,
                formatDateTime(row.createdAt),
                row.status === 'open' ? (
                  <Button
                    key="done"
                    variant="ghost"
                    aria-label={TEXT.DONE_LABEL(row.tenantName ?? '')}
                    isBusy={page.doingId === row.id}
                    onClick={() => page.markDone(row.id)}
                  >
                    {TEXT.DONE}
                  </Button>
                ) : (
                  FOLLOW_UP_STATUS_LABELS[row.status]
                ),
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
