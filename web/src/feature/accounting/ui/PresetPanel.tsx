'use client';

import type { FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  ACCOUNTING_TEXT,
  PRESET_HINTS,
  PRESET_LABELS,
} from '../constants/accounting-text';
import type { AccountingConnection, AccountingPreset } from '../hooks/types';
import { useAccountingPreset } from '../hooks/useAccounting';

const PRESET_OPTIONS = Object.entries(PRESET_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** Ready-made setup for Sepidar, Hamkaran or Mahak (26.11). */
export function PresetPanel({
  connection,
  canEdit,
}: {
  connection: AccountingConnection;
  canEdit: boolean;
}) {
  const preset = useAccountingPreset(connection.preset);
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    preset.apply();
  };

  return (
    <Panel title={ACCOUNTING_TEXT.PRESET}>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <p className="text-sm text-muted">{ACCOUNTING_TEXT.PRESET_HINT}</p>
        <p className="text-sm font-bold">
          {ACCOUNTING_TEXT.PRESET_CURRENT(PRESET_LABELS[connection.preset])}
        </p>
        <div className="grid gap-3 sm:grid-cols-[16rem_minmax(0,1fr)] sm:items-end">
          <SelectField
            label={ACCOUNTING_TEXT.PRESET_FIELD}
            options={PRESET_OPTIONS}
            value={preset.preset}
            disabled={!canEdit}
            onChange={event =>
              preset.setPreset(event.target.value as AccountingPreset)
            }
          />
          <p className="text-xs text-muted sm:pb-2">
            {PRESET_HINTS[preset.preset]}
          </p>
        </div>
        {preset.error ? <ErrorNote text={preset.error} /> : null}
        {preset.result ? (
          <p role="status" className="text-sm text-good">
            {ACCOUNTING_TEXT.PRESET_DONE(
              formatNumber(preset.result.addedMappings)
            )}
          </p>
        ) : null}
        {canEdit ? (
          <div className="flex justify-end">
            <Button type="submit" isBusy={preset.isApplying}>
              {ACCOUNTING_TEXT.PRESET_APPLY}
            </Button>
          </div>
        ) : null}
      </form>
    </Panel>
  );
}
