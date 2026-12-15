'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { ErrorNote } from '@/shared/components/base/StateViews';

import { FIELD_LABELS, IMPORT_TEXT as TEXT } from '../constants/import-text';
import type { ImportWizardState } from '../hooks/useImportWizard';

const NO_COLUMN = '';

export function MappingStep({ wizard }: { wizard: ImportWizardState }) {
  const header = wizard.table?.header ?? [];
  const firstRow = wizard.table?.rows[0] ?? [];
  const rows = (wizard.target?.fields ?? []).map(field => {
    const label = FIELD_LABELS[field.key] ?? field.key;
    const column = wizard.mapping[field.key];
    return {
      key: field.key,
      cells: [
        <span key="label" className="flex items-center gap-2">
          {label}
          {field.isRequired ? <Chip label={TEXT.REQUIRED} tone="warn" /> : null}
        </span>,
        <select
          key="column"
          aria-label={`${TEXT.COLUMN}: ${label}`}
          value={column == null ? NO_COLUMN : String(column)}
          onChange={event =>
            wizard.setColumn(
              field.key,
              event.target.value === NO_COLUMN
                ? null
                : Number(event.target.value)
            )
          }
          className="min-h-9 w-48 rounded-md border border-line bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-accent"
        >
          <option value={NO_COLUMN}>{TEXT.NO_COLUMN}</option>
          {header.map((name, index) => (
            <option key={`${index}-${name}`} value={String(index)}>
              {name || String(index + 1)}
            </option>
          ))}
        </select>,
        <span key="sample" className="text-muted">
          {column == null ? '' : (firstRow[column] ?? '')}
        </span>,
      ],
    };
  });

  return (
    <div className="flex flex-col gap-3">
      <DataTable
        caption={TEXT.STEP_MAP}
        heads={[TEXT.FIELD, TEXT.COLUMN, TEXT.SAMPLE]}
        rows={rows}
      />
      {wizard.missingRequired ? <ErrorNote text={TEXT.MAP_MISSING} /> : null}
      {wizard.error ? <ErrorNote text={wizard.error} /> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={wizard.upload}
          isBusy={wizard.isBusy}
          disabled={wizard.missingRequired}
        >
          {wizard.isBusy ? TEXT.UPLOADING : TEXT.UPLOAD}
        </Button>
        <Button variant="secondary" onClick={wizard.back}>
          {TEXT.BACK}
        </Button>
      </div>
    </div>
  );
}
