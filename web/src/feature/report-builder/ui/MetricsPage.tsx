'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import {
  BUILDER_TEXT as TEXT,
  MEASURE_LABELS,
  OP_LABELS,
  SOURCE_LABELS,
  VALUELESS_OPS,
} from '../constants/report-builder-text';
import {
  fieldLabel,
  useMetricsPage,
  useMetricValue,
} from '../hooks/useReportBuilder';
import type { MetricDefinition } from '../hooks/types';

import { MetricForm } from './MetricForm';
import { REPORTS_PATH } from './ReportEditor';

const linkClass =
  'inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** "What is counted", written out in words. */
const definition = (metric: MetricDefinition): string => {
  const measure = metric.measureField
    ? `${MEASURE_LABELS[metric.measure]} ${fieldLabel(metric.measureField)}`
    : MEASURE_LABELS[metric.measure];
  const conditions = metric.filters
    .map(filter =>
      [
        fieldLabel(filter.field),
        OP_LABELS[filter.op],
        VALUELESS_OPS.includes(filter.op) ? '' : (filter.value ?? ''),
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(` ${TEXT.AND} `);
  const base = `${measure} ${SOURCE_LABELS[metric.source]}`;
  return conditions ? `${base} ${TEXT.WHERE} ${conditions}` : base;
};

function MetricValue({
  metric,
  range,
}: {
  metric: MetricDefinition;
  range: { from: string | null; to: string | null };
}) {
  const state = useMetricValue(metric.id, range);
  const isMoney =
    metric.measure !== 'count' &&
    ['total', 'paidTotal', 'discountTotal', 'value', 'budget'].includes(
      metric.measureField ?? ''
    );
  if (state.isLoading) return <span className="text-muted">…</span>;
  if (state.error) return <span className="text-danger">{state.error}</span>;
  if (state.value === null) return <span>{TEXT.NONE}</span>;
  return (
    <strong className="text-lg">
      {isMoney ? formatTomans(state.value) : formatNumber(state.value)}
    </strong>
  );
}

/** Each metric says exactly what it counts (13.16). */
export function MetricsPage() {
  const page = useMetricsPage();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [editing, setEditing] = useState<MetricDefinition | 'new' | null>(null);
  const [deleting, setDeleting] = useState<MetricDefinition | null>(null);
  const range = { from: from || null, to: to || null };
  const current = editing === 'new' ? null : editing;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.METRICS}
        actions={
          <>
            <Link href={REPORTS_PATH} className={linkClass}>
              {TEXT.BACK}
            </Link>
            <Button onClick={() => setEditing('new')}>{TEXT.NEW_METRIC}</Button>
          </>
        }
      />
      <p className="text-sm text-muted">{TEXT.METRICS_HINT}</p>
      <div className="grid max-w-md grid-cols-2 gap-3">
        <TextField
          label={TEXT.FROM}
          type="date"
          dir="ltr"
          value={from}
          onChange={event => setFrom(event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="date"
          dir="ltr"
          value={to}
          onChange={event => setTo(event.target.value)}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.metrics.length === 0 ? (
        <EmptyState text={TEXT.METRIC_EMPTY} />
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {page.metrics.map(metric => (
          <Panel key={metric.id} title={metric.name}>
            <div className="flex flex-col gap-2 text-sm">
              <p>
                {TEXT.VALUE_NOW}: <MetricValue metric={metric} range={range} />
              </p>
              <p>
                <span className="text-muted">{TEXT.DEFINITION}: </span>
                {definition(metric)}
              </p>
              {metric.description ? <p>{metric.description}</p> : null}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setEditing(metric)}>
                  {TEXT.EDIT}
                </Button>
                <Button variant="ghost" onClick={() => setDeleting(metric)}>
                  {TEXT.DELETE}
                </Button>
              </div>
            </div>
          </Panel>
        ))}
      </div>
      <Modal
        title={current ? current.name : TEXT.NEW_METRIC}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <MetricForm
            key={current?.id ?? 'new'}
            metric={current}
            state={page}
            onDone={() => setEditing(null)}
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE}
        message={deleting ? TEXT.DELETE_MESSAGE(deleting.name) : ''}
        confirmLabel={TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          deleting && page.remove.run(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
