'use client';

import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  SERVICE_HEALTH_TEXT as TEXT,
  SERVICE_NAMES,
  STATE_LABELS,
  STATE_TONES,
} from '../constants/service-health-text';
import type { MonitoredServiceStatus } from '../hooks/types';
import { useServiceHealth } from '../hooks/useServiceHealth';

function ServiceCard({ item }: { item: MonitoredServiceStatus }) {
  return (
    <li className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-bold">{SERVICE_NAMES[item.service]}</h2>
        <Chip label={STATE_LABELS[item.state]} tone={STATE_TONES[item.state]} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted">{TEXT.CALLS}</dt>
        <dd>{formatNumber(item.total)}</dd>
        <dt className="text-muted">{TEXT.FAILED}</dt>
        <dd className={item.failed ? 'font-bold text-danger' : ''}>
          {formatNumber(item.failed)}
        </dd>
        <dt className="text-muted">{TEXT.LAST_OK}</dt>
        <dd>{item.lastOkAt ? formatDateTime(item.lastOkAt) : TEXT.NEVER}</dd>
        <dt className="text-muted">{TEXT.LAST_FAILED}</dt>
        <dd>
          {item.lastFailedAt ? formatDateTime(item.lastFailedAt) : TEXT.NEVER}
        </dd>
      </dl>
      {item.lastError ? (
        <p className="mt-2 text-sm">
          <span className="text-muted">{TEXT.LAST_ERROR}: </span>
          <span dir="auto" className="break-words">
            {item.lastError}
          </span>
        </p>
      ) : null}
    </li>
  );
}

/** For the business's technical manager: which outside service is failing (16.10). */
export function ServiceHealthPage() {
  const page = useServiceHealth();
  const report = page.report;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {report ? (
        <>
          <p className="text-sm text-muted">
            {TEXT.HINT(report.windowHours)} {TEXT.CHECKED}:{' '}
            {formatDateTime(report.checkedAt)}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {report.services.map(item => (
              <ServiceCard key={item.service} item={item} />
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
