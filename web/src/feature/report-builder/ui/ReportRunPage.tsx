'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { BUILDER_TEXT as TEXT } from '../constants/report-builder-text';
import { useReportRun } from '../hooks/useReportBuilder';

import { REPORTS_PATH } from './ReportEditor';
import { ResultTable } from './ResultTable';

const linkClass =
  'inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** A saved report run now, with Excel, CSV and print/PDF (13.15). */
export function ReportRunPage({ id }: { id: string }) {
  const page = useReportRun(id);
  const name = page.report?.name ?? TEXT.TITLE;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={name}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Link href={REPORTS_PATH} className={linkClass}>
              {TEXT.BACK}
            </Link>
            <Link href={`${REPORTS_PATH}/${id}/edit`} className={linkClass}>
              {TEXT.EDIT}
            </Link>
            <Button
              variant="secondary"
              isBusy={page.isRefreshing}
              onClick={page.refresh}
            >
              {TEXT.RUN}
            </Button>
            <Button
              variant="secondary"
              disabled={!page.run}
              onClick={page.downloadExcel}
            >
              {TEXT.EXPORT_EXCEL}
            </Button>
            <Button
              variant="secondary"
              disabled={!page.run}
              onClick={page.downloadCsv}
            >
              {TEXT.EXPORT_CSV}
            </Button>
            <Button
              variant="secondary"
              disabled={!page.run}
              onClick={page.print}
            >
              {TEXT.PRINT}
            </Button>
          </div>
        }
      />
      {page.report?.description ? (
        <p className="text-sm text-muted">{page.report.description}</p>
      ) : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={page.error ?? TEXT.NOT_FOUND} /> : null}
      {page.run ? (
        <section className="rounded-lg border border-line bg-surface p-4">
          <ResultTable run={page.run} caption={name} values={page.values} />
        </section>
      ) : null}
    </div>
  );
}
