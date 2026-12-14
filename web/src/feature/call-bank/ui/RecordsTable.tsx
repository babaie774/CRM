'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  CALL_BANK_PATHS,
  CALL_BANK_TEXT as TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/call-bank-text';
import type { BankRecord, BankRecordStatus } from '../hooks/types';
import type { useCallListPage } from '../hooks/useCallListPage';

import { ErrorLine, linkClass, tableShellClass } from './call-bank-ui';

type ListPage = ReturnType<typeof useCallListPage>;

const STATUSES = Object.keys(STATUS_LABELS) as BankRecordStatus[];

function RecordAction({
  record,
  page,
}: {
  record: BankRecord;
  page: ListPage;
}) {
  if (record.leadId) {
    return (
      <Link href={CALL_BANK_PATHS.leadOf(record.leadId)} className={linkClass}>
        {TEXT.OPEN_LEAD}
      </Link>
    );
  }
  if (record.status !== 'closed') return null;
  return (
    <Button
      variant="ghost"
      isBusy={page.reopen.isBusy}
      onClick={() => page.reopen.run(record.id)}
    >
      {TEXT.REOPEN}
    </Button>
  );
}

/** The list's rows with a status filter and a phone or name search. */
export function RecordsTable({ page }: { page: ListPage }) {
  const [search, setSearch] = useState(page.filter.search ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.setFilter({ q: search.trim() || undefined });
  };

  return (
    <Panel title={TEXT.RECORDS}>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-56">
          <SelectField
            label={TEXT.STATUS}
            options={[
              { value: '', label: TEXT.ALL_STATUSES },
              ...STATUSES.map(status => ({
                value: status,
                label: STATUS_LABELS[status],
              })),
            ]}
            value={page.filter.status ?? ''}
            onChange={event => page.setFilter({ status: event.target.value })}
          />
        </div>
        <form onSubmit={submit} className="flex items-end gap-2">
          <TextField
            label={TEXT.SEARCH}
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            {TEXT.SEARCH}
          </Button>
        </form>
      </div>
      <ErrorLine text={page.reopen.error} />
      <div className={tableShellClass}>
        {page.isRecordsLoading ? <LoadingRows /> : null}
        {!page.isRecordsLoading && page.records.length === 0 ? (
          <EmptyState text={TEXT.RECORDS_EMPTY} />
        ) : null}
        {page.records.length > 0 ? (
          <DataTable
            caption={TEXT.RECORDS}
            heads={[
              TEXT.PHONE,
              TEXT.NAME,
              TEXT.STATUS,
              TEXT.ATTEMPTS,
              TEXT.LAST_CALL,
              TEXT.NEXT_CALL,
              TEXT.HOLDER,
              TEXT.ACTIONS,
            ]}
            rows={page.records.map(record => ({
              key: record.id,
              cells: [
                <span key="phone" dir="ltr">
                  {record.phone}
                </span>,
                record.name ?? TEXT.NO_VALUE,
                <Chip
                  key="status"
                  label={STATUS_LABELS[record.status]}
                  tone={STATUS_TONES[record.status]}
                />,
                formatNumber(record.attempts),
                record.lastCalledAt
                  ? formatDateTime(record.lastCalledAt)
                  : TEXT.NO_VALUE,
                record.nextCallAt
                  ? formatDateTime(record.nextCallAt)
                  : TEXT.NO_VALUE,
                record.lockedByName ?? TEXT.NO_VALUE,
                <RecordAction key="action" record={record} page={page} />,
              ],
            }))}
          />
        ) : null}
      </div>
      {page.total > page.limit ? (
        <div className="mt-3">
          <Pagination
            page={page.filter.page}
            limit={page.limit}
            total={page.total}
            onChange={next => page.setFilter({ page: next })}
          />
        </div>
      ) : null}
    </Panel>
  );
}
