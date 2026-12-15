'use client';

import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { StatCard } from '@/shared/components/base/StatCard';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  FIELD_LABELS,
  IMPORT_TEXT as TEXT,
  PROBLEM_LABELS,
} from '../constants/import-text';
import type { ImportWizardState } from '../hooks/useImportWizard';

export function CheckStep({ wizard }: { wizard: ImportWizardState }) {
  const job = wizard.job;
  if (!job) return null;
  const fields = (wizard.target?.fields ?? []).filter(
    field => job.mapping[field.key] != null
  );
  const fieldLabel = (key: string) => FIELD_LABELS[key] ?? key;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label={TEXT.TOTAL_ROWS} value={formatNumber(job.totalRows)} />
        <StatCard label={TEXT.VALID_ROWS} value={formatNumber(job.validRows)} />
        <StatCard
          label={TEXT.PROBLEM_ROWS}
          value={formatNumber(job.problemCount)}
          isAlert={job.problemCount > 0}
        />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">{TEXT.PREVIEW}</h3>
        <DataTable
          caption={TEXT.PREVIEW}
          heads={[TEXT.ROW, ...fields.map(field => fieldLabel(field.key))]}
          rows={job.preview.map(item => ({
            key: String(item.row),
            cells: [
              formatNumber(item.row),
              ...fields.map(field => item.values[field.key] ?? ''),
            ],
          }))}
        />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">{TEXT.PROBLEMS}</h3>
        {job.problems.length ? (
          <DataTable
            caption={TEXT.PROBLEMS}
            heads={[TEXT.ROW, TEXT.FIELD, TEXT.PROBLEM]}
            rows={job.problems.map(item => ({
              key: `${item.row}-${item.field}`,
              cells: [
                formatNumber(item.row),
                fieldLabel(item.field),
                PROBLEM_LABELS[item.problem],
              ],
            }))}
          />
        ) : (
          <EmptyState text={TEXT.NO_PROBLEMS} />
        )}
      </div>
      {wizard.error ? <ErrorNote text={wizard.error} /> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={wizard.apply}
          disabled={job.validRows === 0}
          isBusy={wizard.isBusy}
        >
          {TEXT.START}
        </Button>
        <Button variant="secondary" onClick={wizard.cancel}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </div>
  );
}
