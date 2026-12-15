'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  IMPORT_TEXT as TEXT,
  SOURCE_LABELS,
  TARGET_LABELS,
} from '../constants/import-text';
import type { ImportMoneyUnit, ImportSource } from '../hooks/types';
import type { ImportWizardState } from '../hooks/useImportWizard';

const ACCEPT =
  '.xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function FileStep({ wizard }: { wizard: ImportWizardState }) {
  const presets = wizard.presets;
  const [source, setSource] = useState<ImportSource>(
    wizard.choice?.source ?? 'excel'
  );
  const [target, setTarget] = useState(
    wizard.choice?.target ?? presets?.targets[0]?.key ?? 'contacts'
  );
  const [moneyUnit, setMoneyUnit] = useState<ImportMoneyUnit>(
    wizard.choice?.moneyUnit ?? 'toman'
  );
  const [isDuplicateAllowed, setIsDuplicateAllowed] = useState(
    wizard.choice?.isDuplicateAllowed ?? false
  );
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState<string | undefined>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setNote(TEXT.FILE_REQUIRED);
      return;
    }
    setNote(undefined);
    wizard.readFile({ source, target, moneyUnit, isDuplicateAllowed, file });
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.SOURCE}
          value={source}
          onChange={event => setSource(event.target.value as ImportSource)}
          options={(presets?.sources ?? []).map(value => ({
            value,
            label: SOURCE_LABELS[value],
          }))}
        />
        <SelectField
          label={TEXT.TARGET}
          value={target}
          onChange={event => setTarget(event.target.value)}
          options={(presets?.targets ?? []).map(item => ({
            value: item.key,
            label: TARGET_LABELS[item.key] ?? item.key,
          }))}
        />
        <SelectField
          label={TEXT.MONEY_UNIT}
          value={moneyUnit}
          onChange={event =>
            setMoneyUnit(event.target.value as ImportMoneyUnit)
          }
          options={[
            { value: 'toman', label: TEXT.TOMAN },
            { value: 'rial', label: TEXT.RIAL },
          ]}
        />
        <TextField
          label={TEXT.FILE}
          type="file"
          accept={ACCEPT}
          error={note}
          onChange={event => setFile(event.target.files?.[0] ?? null)}
        />
      </div>
      <CheckboxField
        label={TEXT.ALLOW_DUPLICATES}
        checked={isDuplicateAllowed}
        onChange={setIsDuplicateAllowed}
      />
      <p className="text-xs text-muted">{TEXT.COLUMNS_NOTE}</p>
      <FormFooter
        label={TEXT.READ_FILE}
        isSaving={wizard.isBusy}
        error={wizard.error}
      />
    </form>
  );
}
