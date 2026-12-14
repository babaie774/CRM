import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { CHEQUE_TEXT as TEXT } from '../constants/cheque-text';
import type {
  ChequeBucket,
  ChequeSideSummary,
  ChequeSummary,
} from '../hooks/types';

const TONE_CLASS = { bad: 'text-danger', warn: 'text-warn' };

function Bucket({
  label,
  bucket,
  tone,
}: {
  label: string;
  bucket: ChequeBucket;
  tone?: 'bad' | 'warn';
}) {
  const color = bucket.count > 0 && tone ? TONE_CLASS[tone] : '';
  return (
    <div className="flex flex-col gap-1 rounded-md border border-line p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`text-base font-bold ${color}`}>
        {formatTomansShort(bucket.amount)}
      </dd>
      <dd className="text-xs text-muted">
        {TEXT.SUMMARY_COUNT(formatNumber(bucket.count))}
      </dd>
    </div>
  );
}

function Side({
  title,
  side,
  dueSoonDays,
}: {
  title: string;
  side: ChequeSideSummary;
  dueSoonDays: number;
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4"
    >
      <h2 className="text-sm font-bold">{title}</h2>
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Bucket label={TEXT.SUMMARY_OPEN} bucket={side.open} />
        <Bucket
          label={TEXT.SUMMARY_DUE_SOON(formatNumber(dueSoonDays))}
          bucket={side.dueSoon}
          tone="warn"
        />
        <Bucket
          label={TEXT.SUMMARY_OVERDUE}
          bucket={side.overdue}
          tone="bad"
        />
        <Bucket label={TEXT.SUMMARY_BOUNCED} bucket={side.bounced} tone="bad" />
      </dl>
    </section>
  );
}

export function ChequeSummaryCards({ summary }: { summary: ChequeSummary }) {
  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <Side
        title={TEXT.SIDE_RECEIVED}
        side={summary.received}
        dueSoonDays={summary.dueSoonDays}
      />
      <Side
        title={TEXT.SIDE_PAID}
        side={summary.paid}
        dueSoonDays={summary.dueSoonDays}
      />
    </div>
  );
}
