'use client';

import Link from 'next/link';

import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatTomans, todayInputDate } from '@/shared/utils/format';

import {
  CHEQUE_PATHS,
  CHEQUE_TEXT as TEXT,
  DIRECTION_LABELS,
  STATUS_LABELS,
} from '../constants/cheque-text';
import { useChequeList } from '../hooks/useChequeList';
import type { Cheque } from '../hooks/types';

import { ChequeSummaryCards } from './ChequeSummaryCards';
import {
  buttonLinkClass,
  Hint,
  isOverdue,
  linkClass,
  StatusChip,
} from './cheque-ui';

const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const DIRECTION_OPTIONS = optionsOf(DIRECTION_LABELS);
const STATUS_OPTIONS = optionsOf(STATUS_LABELS);
const OPEN = new Set(['pending', 'deposited']);

function DueCell({ cheque, today }: { cheque: Cheque; today: string }) {
  const isLate = OPEN.has(cheque.status) && isOverdue(cheque.dueDate, today);
  return (
    <span className={isLate ? 'font-bold text-danger' : undefined}>
      {formatDate(cheque.dueDate)}
      {isLate ? ` (${TEXT.OVERDUE_TAG})` : ''}
    </span>
  );
}

/** Received and paid cheques, with totals by due date (18.19). */
export function ChequeList() {
  const list = useChequeList();
  const items = list.result?.items ?? [];
  const today = todayInputDate();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <Link href={CHEQUE_PATHS.create} className={buttonLinkClass}>
            {TEXT.NEW}
          </Link>
        }
      />
      <Hint>{TEXT.HINT}</Hint>
      {list.summary ? <ChequeSummaryCards summary={list.summary} /> : null}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_12rem]">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          defaultValue={list.search}
          onChange={event => list.setSearch(event.target.value)}
        />
        <SelectField
          label={TEXT.DIRECTION}
          options={DIRECTION_OPTIONS}
          placeholder={TEXT.ALL}
          value={list.direction}
          onChange={event => list.setDirection(event.target.value)}
        />
        <SelectField
          label={TEXT.STATUS}
          options={STATUS_OPTIONS}
          placeholder={TEXT.ALL}
          value={list.status}
          onChange={event => list.setStatus(event.target.value)}
        />
      </div>
      <section className="relative rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.TITLE}
            heads={[
              TEXT.SAYAD,
              TEXT.DIRECTION,
              TEXT.PARTY,
              TEXT.BANK,
              TEXT.AMOUNT_COLUMN,
              TEXT.DUE_DATE,
              TEXT.STATUS,
            ]}
            rows={items.map(cheque => ({
              key: cheque.id,
              cells: [
                <Link
                  key="sayad"
                  href={CHEQUE_PATHS.one(cheque.id)}
                  className={`${linkClass} font-bold tabular-nums`}
                  dir="ltr"
                >
                  {cheque.sayadNumber}
                </Link>,
                DIRECTION_LABELS[cheque.direction],
                cheque.partyName,
                cheque.bankName,
                formatTomans(cheque.amount),
                <DueCell key="due" cheque={cheque} today={today} />,
                <StatusChip key="status" status={cheque.status} />,
              ],
            }))}
          />
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
    </div>
  );
}
