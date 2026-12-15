'use client';

import { DataTable } from '@/shared/components/base/DataTable';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import {
  FORECAST_LABELS,
  INSIGHTS_TEXT as TEXT,
} from '../constants/sales-insights-text';
import type { ExpertInsight, ForecastBucketKey } from '../hooks/types';
import { oneDecimal } from '../utils/insight.utils';

const n = formatNumber;
const daysOrNone = (value: number | null) =>
  value === null ? TEXT.NONE : n(oneDecimal(value));

interface Group {
  leads: number;
  valid: number;
  converted: number;
}

export function SourcesTable({
  rows,
}: {
  rows: (Group & { source: string })[];
}) {
  return (
    <DataTable
      caption={TEXT.SOURCES}
      heads={[TEXT.SOURCE, TEXT.LEADS, TEXT.VALID, TEXT.CONVERTED]}
      rows={rows.map(row => ({
        key: row.source,
        cells: [row.source, n(row.leads), n(row.valid), n(row.converted)],
      }))}
    />
  );
}

export function CampaignsTable({
  rows,
}: {
  rows: (Group & { campaignId: string; name: string; spent: number })[];
}) {
  return (
    <DataTable
      caption={TEXT.CAMPAIGNS}
      heads={[
        TEXT.CAMPAIGN,
        TEXT.SPENT,
        TEXT.LEADS,
        TEXT.VALID,
        TEXT.CONVERTED,
      ]}
      rows={rows.map(row => ({
        key: row.campaignId,
        cells: [
          row.name,
          formatTomans(row.spent),
          n(row.leads),
          n(row.valid),
          n(row.converted),
        ],
      }))}
    />
  );
}

export function ExpertsTable({ rows }: { rows: ExpertInsight[] }) {
  return (
    <DataTable
      caption={TEXT.EXPERTS}
      heads={[
        TEXT.EXPERT,
        TEXT.LEADS,
        TEXT.ON_TIME,
        TEXT.MEDIAN_RESPONSE,
        TEXT.CONVERTED,
        TEXT.WON,
        TEXT.WON_AMOUNT,
        TEXT.OPEN_DEALS,
        TEXT.CALLS,
      ]}
      rows={rows.map(row => ({
        key: row.userId,
        cells: [
          row.userName ?? TEXT.NONE,
          n(row.leads),
          n(row.onTime),
          row.medianResponseMinutes === null
            ? TEXT.NONE
            : TEXT.MINUTES(n(Math.round(row.medianResponseMinutes))),
          n(row.converted),
          n(row.won),
          formatTomans(row.wonAmount),
          n(row.openDeals),
          n(row.calls),
        ],
      }))}
    />
  );
}

export function ReasonsTable({
  caption,
  rows,
}: {
  caption: string;
  rows: { label: string | null; count: number }[];
}) {
  return (
    <DataTable
      caption={caption}
      heads={[TEXT.REASON, TEXT.COUNT]}
      rows={rows.map(row => ({
        key: row.label ?? 'none',
        cells: [row.label ?? TEXT.NO_REASON, n(row.count)],
      }))}
    />
  );
}

export function StagesTable({
  rows,
}: {
  rows: {
    stageId: string;
    name: string;
    entered: number;
    advanced: number;
    lost: number;
    avgDaysInStage: number | null;
    openNow: number;
    staleNow: number;
    openValue: number;
  }[];
}) {
  return (
    <DataTable
      caption={TEXT.STAGES}
      heads={[
        TEXT.STAGE,
        TEXT.ENTERED,
        TEXT.ADVANCED,
        TEXT.LOST,
        TEXT.AVG_DAYS,
        TEXT.OPEN_NOW,
        TEXT.STALE_NOW,
        TEXT.OPEN_VALUE,
      ]}
      rows={rows.map(row => ({
        key: row.stageId,
        cells: [
          row.name,
          n(row.entered),
          n(row.advanced),
          n(row.lost),
          daysOrNone(row.avgDaysInStage),
          n(row.openNow),
          <span key="stale" className={row.staleNow ? 'text-danger' : ''}>
            {n(row.staleNow)}
          </span>,
          formatTomans(row.openValue),
        ],
      }))}
    />
  );
}

export function ForecastTable({
  rows,
}: {
  rows: {
    bucket: ForecastBucketKey;
    count: number;
    value: number;
    weighted: number;
  }[];
}) {
  return (
    <DataTable
      caption={TEXT.FORECAST}
      heads={[TEXT.BUCKET, TEXT.COUNT, TEXT.VALUE, TEXT.WEIGHTED]}
      rows={rows.map(row => ({
        key: row.bucket,
        cells: [
          FORECAST_LABELS[row.bucket],
          n(row.count),
          formatTomans(row.value),
          formatTomans(row.weighted),
        ],
      }))}
    />
  );
}

export const durationText = (row: {
  count: number;
  avgDays: number | null;
  medianDays: number | null;
}) =>
  row.count === 0
    ? TEXT.NONE
    : TEXT.DAYS_SUMMARY(
        daysOrNone(row.avgDays),
        daysOrNone(row.medianDays),
        n(row.count)
      );
