'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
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
  DESK_PATHS,
  DESK_TEXT as TEXT,
  THREAD_STATUS_LABELS,
} from '../constants/desk-text';
import type { SupportThreadStatus } from '../hooks/types';
import { useSupportDesk } from '../hooks/useSupportDesk';

import { linkClass, tableShellClass } from './vendor-ui';

const statusOptions = () =>
  Object.entries(THREAD_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

/** Every business's support conversations for the vendor's team (29.07). */
export function SupportDeskPage() {
  const page = useSupportDesk();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.DESK} />
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={statusOptions()}
          value={page.status}
          onChange={event =>
            page.setStatus(event.target.value as SupportThreadStatus | '')
          }
        />
      </div>
      <div className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.DESK}
            heads={[
              TEXT.SUBJECT,
              TEXT.CUSTOMER,
              TEXT.USER,
              TEXT.STATUS,
              TEXT.LAST,
            ]}
            rows={page.rows.map(row => ({
              key: row.id,
              cells: [
                <span key="subject" className="flex items-center gap-2">
                  <Link
                    href={DESK_PATHS.thread(row.id)}
                    className={`${linkClass} font-bold`}
                  >
                    {row.subject}
                  </Link>
                  {row.isUnread ? <Chip label={TEXT.NEW} tone="info" /> : null}
                </span>,
                row.tenantName ?? '',
                row.userName ?? '',
                THREAD_STATUS_LABELS[row.status],
                formatDateTime(row.lastMessageAt),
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
