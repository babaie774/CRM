'use client';

import Link from 'next/link';

import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import {
  ATTRIBUTION_PATHS,
  ATTRIBUTION_TEXT as TEXT,
  MODEL_LABELS,
  TOUCH_KIND_LABELS,
} from '../constants/attribution-text';
import type { AttributionModel, AttributionRow } from '../hooks/types';
import { useAttributionPage } from '../hooks/useAttribution';

const linkClass =
  'text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

const MODELS = Object.entries(MODEL_LABELS).map(([value, label]) => ({
  value,
  label,
}));

function ChannelName({ row }: { row: AttributionRow }) {
  if (row.kind === 'campaign')
    return (
      <Link href={ATTRIBUTION_PATHS.campaign(row.key)} className={linkClass}>
        {row.label}
      </Link>
    );
  if (row.kind === 'referral')
    return (
      <Link href={ATTRIBUTION_PATHS.contact(row.key)} className={linkClass}>
        {row.label}
      </Link>
    );
  return <>{row.label}</>;
}

/** How paid revenue splits over campaigns, referrers and sources (25.08). */
export function AttributionPage() {
  const page = useAttributionPage();
  const report = page.report;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <TextField
          label={TEXT.FROM}
          type="date"
          value={page.from}
          onChange={event => page.setFrom(event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="date"
          value={page.to}
          onChange={event => page.setTo(event.target.value)}
        />
        <SelectField
          label={TEXT.MODEL}
          value={page.model}
          options={MODELS}
          onChange={event =>
            page.setModel(event.target.value as AttributionModel)
          }
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.error ? <ErrorNote text={page.error} /> : null}
      {report ? (
        <>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface p-4">
              <dt className="text-sm text-muted">{TEXT.TOTAL}</dt>
              <dd className="text-lg font-bold">
                {formatTomans(report.totalRevenue)}
              </dd>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4">
              <dt className="text-sm text-muted">{TEXT.UNATTRIBUTED}</dt>
              <dd className="text-lg font-bold">
                {formatTomans(report.unattributed)}
              </dd>
            </div>
          </dl>
          {report.rows.length === 0 ? (
            <EmptyState text={TEXT.EMPTY} />
          ) : (
            <section className="rounded-lg border border-line bg-surface">
              <DataTable
                caption={TEXT.CAPTION}
                heads={[
                  TEXT.CHANNEL,
                  TEXT.KIND_COLUMN,
                  TEXT.CUSTOMERS,
                  TEXT.TOUCHES,
                  TEXT.REVENUE,
                ]}
                rows={report.rows.map(row => ({
                  key: `${row.kind}:${row.key}`,
                  cells: [
                    <ChannelName key="name" row={row} />,
                    TOUCH_KIND_LABELS[row.kind],
                    formatNumber(row.customers),
                    formatNumber(row.touches),
                    formatTomans(row.revenue),
                  ],
                }))}
              />
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
