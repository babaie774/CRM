'use client';

import { useState } from 'react';

import type { AutomationRun, AutomationRunStatus } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  AUTOMATION_TEXT,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_TONES,
  handlerLabel,
} from '../constants/automation-text';
import { useAutomationRuns } from '../hooks/useAutomationRuns';

import { AutomationRunDetails } from './AutomationRunDetails';

const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function AutomationRunsPage() {
  const runs = useAutomationRuns();
  const [open, setOpen] = useState<AutomationRun | null>(null);
  const items = runs.result?.items ?? [];

  const filter = (status: AutomationRunStatus | undefined, label: string) => (
    <Button
      key={status ?? 'all'}
      variant={runs.status === status ? 'primary' : 'secondary'}
      aria-pressed={runs.status === status}
      onClick={() => runs.setStatus(status)}
    >
      {label}
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={AUTOMATION_TEXT.TITLE} />
      <p className="text-sm text-muted">{AUTOMATION_TEXT.HINT}</p>
      <div
        role="group"
        aria-label={AUTOMATION_TEXT.FILTER}
        className="flex flex-wrap gap-2"
      >
        {filter(undefined, AUTOMATION_TEXT.ALL)}
        {STATUS_ORDER.map(status =>
          filter(
            status,
            `${STATUS_LABELS[status]} (${formatNumber(runs.summary?.[status] ?? 0)})`
          )
        )}
      </div>
      {runs.actionError ? <ErrorNote text={runs.actionError} /> : null}
      <section
        aria-label={AUTOMATION_TEXT.TITLE}
        className="rounded-lg border border-line bg-surface"
      >
        {runs.isLoading ? <LoadingRows /> : null}
        {runs.hasError ? <ErrorNote text={AUTOMATION_TEXT.LOAD_ERROR} /> : null}
        {!runs.isLoading && !runs.hasError && items.length === 0 ? (
          <EmptyState text={AUTOMATION_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className={HEAD_CLASS}>
                    {AUTOMATION_TEXT.HANDLER}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {AUTOMATION_TEXT.STATUS}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {AUTOMATION_TEXT.ATTEMPTS}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {AUTOMATION_TEXT.WHEN}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    <span className="sr-only">{AUTOMATION_TEXT.DETAILS}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map(run => {
                  const name = handlerLabel(run.handler);
                  return (
                    <tr key={run.id}>
                      <td className="px-4 py-2">
                        <p className="font-bold whitespace-nowrap">{name}</p>
                        {run.error ? (
                          <p
                            dir="ltr"
                            className="max-w-72 truncate text-xs text-danger"
                          >
                            {run.error}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-2">
                        <Chip
                          label={STATUS_LABELS[run.status]}
                          tone={STATUS_TONES[run.status]}
                        />
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        {AUTOMATION_TEXT.ATTEMPTS_OF(
                          formatNumber(run.attempts),
                          formatNumber(run.maxAttempts)
                        )}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        {formatDateTime(run.finishedAt ?? run.createdAt)}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            aria-label={AUTOMATION_TEXT.DETAILS_LABEL(name)}
                            onClick={() => setOpen(run)}
                          >
                            {AUTOMATION_TEXT.DETAILS}
                          </Button>
                          {run.status === 'failed' ||
                          run.status === 'skipped' ? (
                            <Button
                              variant="secondary"
                              aria-label={AUTOMATION_TEXT.RETRY_LABEL(name)}
                              isBusy={runs.actingId === run.id}
                              onClick={() => runs.act(run.id, 'retry')}
                            >
                              {AUTOMATION_TEXT.RETRY}
                            </Button>
                          ) : null}
                          {run.status === 'queued' ? (
                            <Button
                              variant="ghost"
                              aria-label={AUTOMATION_TEXT.CANCEL_LABEL(name)}
                              isBusy={runs.actingId === run.id}
                              onClick={() => runs.act(run.id, 'cancel')}
                            >
                              {AUTOMATION_TEXT.CANCEL}
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
        {runs.result ? (
          <Pagination
            page={runs.page}
            limit={runs.result.limit}
            total={runs.result.total}
            onChange={runs.setPage}
          />
        ) : null}
      </section>
      <Modal
        title={open ? handlerLabel(open.handler) : AUTOMATION_TEXT.DETAILS}
        isOpen={open !== null}
        onClose={() => setOpen(null)}
      >
        {open ? <AutomationRunDetails run={open} /> : null}
      </Modal>
    </div>
  );
}
