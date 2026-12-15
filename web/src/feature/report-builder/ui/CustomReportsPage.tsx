'use client';

import Link from 'next/link';
import { useState } from 'react';

import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  BUILDER_TEXT as TEXT,
  FREQUENCY_LABELS,
  SOURCE_LABELS,
} from '../constants/report-builder-text';
import { useCustomReports } from '../hooks/useReportBuilder';
import type { CustomReport } from '../hooks/types';

import { REPORTS_PATH } from './ReportEditor';

const linkClass =
  'inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';
const buttonClass =
  'inline-flex min-h-9 items-center rounded-md bg-sidebar px-4 text-sm font-bold text-sidebar-text hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-accent';

export function CustomReportsPage() {
  const page = useCustomReports();
  const [deleting, setDeleting] = useState<CustomReport | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <>
            <Link href="/reports/metrics" className={linkClass}>
              {TEXT.METRICS}
            </Link>
            <Link href={`${REPORTS_PATH}/new`} className={buttonClass}>
              {TEXT.NEW}
            </Link>
          </>
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.reports.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {page.reports.length > 0 ? (
        <section className="rounded-lg border border-line bg-surface">
          <DataTable
            caption={TEXT.TITLE}
            heads={[
              TEXT.NAME,
              TEXT.SOURCE,
              TEXT.FREQUENCY,
              TEXT.LAST_SENT,
              TEXT.ACTIONS,
            ]}
            rows={page.reports.map(report => ({
              key: report.id,
              cells: [
                <Link
                  key="name"
                  href={`${REPORTS_PATH}/${report.id}`}
                  className={linkClass}
                >
                  {report.name}
                </Link>,
                SOURCE_LABELS[report.source],
                FREQUENCY_LABELS[report.frequency],
                report.lastSentAt
                  ? formatDateTime(report.lastSentAt)
                  : TEXT.NONE,
                <div key="actions" className="flex gap-3">
                  <Link
                    href={`${REPORTS_PATH}/${report.id}/edit`}
                    className={linkClass}
                  >
                    {TEXT.EDIT}
                  </Link>
                  <button
                    type="button"
                    className={linkClass}
                    onClick={() => setDeleting(report)}
                  >
                    {TEXT.DELETE}
                  </button>
                </div>,
              ],
            }))}
          />
        </section>
      ) : null}
      <ConfirmModal
        title={TEXT.DELETE_TITLE}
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
