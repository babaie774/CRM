'use client';

import { Button } from '@/shared/components/base/Button';
import { StatCard } from '@/shared/components/base/StatCard';
import { ErrorNote } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { IMPORT_TEXT as TEXT, PROGRESS_TEXT } from '../constants/import-text';
import type { ImportWizardState } from '../hooks/useImportWizard';

/** Progress while batches run, then the result and the report. */
export function RunStep({ wizard }: { wizard: ImportWizardState }) {
  const job = wizard.job;
  if (!job) return null;
  const isDone = wizard.step === 'done';
  const progress = PROGRESS_TEXT(
    formatNumber(job.doneRows),
    formatNumber(job.validRows)
  );

  return (
    <div className="flex flex-col gap-4">
      {isDone ? (
        <div role="status">
          <h3 className="text-sm font-bold">{TEXT.DONE_TITLE}</h3>
        </div>
      ) : (
        <p role="status" className="text-sm">
          {wizard.isPaused ? TEXT.PAUSED : TEXT.RUNNING}
        </p>
      )}
      <div className="flex flex-col gap-1">
        <progress
          className="h-3 w-full accent-accent"
          max={Math.max(job.validRows, 1)}
          value={job.doneRows}
          aria-label={progress}
        />
        <p className="text-xs text-muted">{progress}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label={TEXT.CREATED} value={formatNumber(job.createdCount)} />
        <StatCard
          label={TEXT.SKIPPED}
          value={formatNumber(job.skippedCount + job.problemCount)}
          isAlert={job.skippedCount + job.problemCount > 0}
        />
      </div>
      {wizard.error ? <ErrorNote text={wizard.error} /> : null}
      <div className="flex flex-wrap gap-2">
        {wizard.isPaused ? (
          <Button onClick={wizard.apply}>{TEXT.RESUME}</Button>
        ) : null}
        {isDone && job.skippedCount + job.problemCount > 0 ? (
          <Button
            variant="secondary"
            onClick={wizard.downloadReport}
            isBusy={wizard.isBusy}
          >
            {TEXT.DOWNLOAD_REPORT}
          </Button>
        ) : null}
        {isDone ? (
          <Button variant="secondary" onClick={wizard.restart}>
            {TEXT.NEW_IMPORT}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
