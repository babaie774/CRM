'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  DEAL_LIST_TEXT as TEXT,
  DEAL_PATHS,
  DEAL_TEXT,
  DEAL_STATUS_LABELS,
  DEAL_STATUS_TONES,
  SORT_LABELS,
} from '../constants/deal-list-text';
import { useDealList } from '../hooks/useDealList';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const HEADS = [
  TEXT.DEAL,
  TEXT.CONTACT,
  TEXT.STAGE,
  TEXT.STATUS,
  TEXT.VALUE,
  TEXT.PROBABILITY,
  TEXT.CLOSE_DATE,
  TEXT.DAYS_IN_STAGE,
  TEXT.OWNER,
];

export function DealListPage() {
  const list = useDealList();
  const items = list.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <>
            <Link
              href={DEAL_PATHS.board}
              className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
            >
              {TEXT.BOARD}
            </Link>
            <Link
              href={DEAL_PATHS.create}
              className="inline-flex min-h-10 items-center rounded-lg bg-sidebar px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-accent"
            >
              {DEAL_TEXT.NEW}
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          defaultValue={list.filter.search ?? ''}
          onChange={event => list.set({ q: event.target.value || undefined })}
        />
        <SelectField
          label={TEXT.PIPELINE}
          placeholder={TEXT.ALL}
          options={list.pipelines.map(pipeline => ({
            value: pipeline.id,
            label: pipeline.name,
          }))}
          value={list.filter.pipelineId ?? ''}
          onChange={event =>
            list.set({ pipeline: event.target.value || undefined })
          }
        />
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={toOptions(DEAL_STATUS_LABELS)}
          value={list.filter.status ?? ''}
          onChange={event =>
            list.set({ status: event.target.value || undefined })
          }
        />
        <SelectField
          label={TEXT.SORT}
          options={toOptions(SORT_LABELS)}
          value={list.filter.sort}
          onChange={event => list.set({ sort: event.target.value })}
        />
        <SelectField
          label={DEAL_TEXT.OWNER_FILTER}
          placeholder={TEXT.ALL}
          options={list.owners}
          value={list.filter.ownerUserId ?? ''}
          onChange={event =>
            list.set({ owner: event.target.value || undefined })
          }
        />
        <TextField
          label={DEAL_TEXT.CLOSE_FROM}
          type="date"
          value={list.filter.closeFrom ?? ''}
          onChange={event =>
            list.set({ from: event.target.value || undefined })
          }
        />
        <TextField
          label={DEAL_TEXT.CLOSE_TO}
          type="date"
          value={list.filter.closeTo ?? ''}
          onChange={event => list.set({ to: event.target.value || undefined })}
        />
        <CheckboxField
          label={TEXT.STALE_ONLY}
          checked={list.filter.isStale === true}
          onChange={isChecked =>
            list.set({ stale: isChecked ? '1' : undefined })
          }
        />
      </div>
      <section className="rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.TITLE}
            heads={HEADS}
            rows={items.map(deal => ({
              key: deal.id,
              cells: [
                <span key="title" className="flex items-center gap-2 font-bold">
                  <Link
                    href={DEAL_PATHS.one(deal.id)}
                    className="inline-flex min-h-9 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {deal.title}
                  </Link>
                  {deal.isStale ? <Chip label={TEXT.STALE} tone="bad" /> : null}
                </span>,
                deal.contactName ?? TEXT.NO_VALUE,
                deal.stageName ?? TEXT.NO_VALUE,
                <Chip
                  key="status"
                  label={DEAL_STATUS_LABELS[deal.status]}
                  tone={DEAL_STATUS_TONES[deal.status]}
                />,
                deal.value === null ? TEXT.NO_VALUE : formatTomans(deal.value),
                TEXT.PERCENT(formatNumber(deal.effectiveProbability)),
                formatDate(deal.expectedCloseDate),
                TEXT.DAYS(formatNumber(deal.daysInStage)),
                deal.ownerName ?? TEXT.NO_VALUE,
              ],
            }))}
          />
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.filter.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
    </div>
  );
}
