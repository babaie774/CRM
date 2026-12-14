'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import type { AccountingMappingKind } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  ACCOUNTING_TEXT,
  CODE_MAX_LENGTH,
  LABEL_MAX_LENGTH,
  MAPPING_KIND_LABELS,
} from '../constants/accounting-text';
import { useAccountingMappings } from '../hooks/useAccounting';

const KIND_OPTIONS = Object.entries(MAPPING_KIND_LABELS).map(
  ([value, label]) => ({ value, label })
);
const DEFAULT_KEY = 'default';

export function MappingsPanel() {
  const mappings = useAccountingMappings();
  const [kind, setKind] = useState<AccountingMappingKind>('revenue_account');
  const [localKey, setLocalKey] = useState(DEFAULT_KEY);
  const [externalCode, setExternalCode] = useState('');
  const [label, setLabel] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    mappings.save(
      {
        kind,
        localKey: localKey.trim(),
        externalCode: externalCode.trim(),
        label: label.trim() || undefined,
      },
      () => {
        setExternalCode('');
        setLabel('');
      }
    );
  };

  return (
    <Panel title={ACCOUNTING_TEXT.MAPPINGS}>
      <p className="mb-3 text-sm text-muted">{ACCOUNTING_TEXT.MAPPINGS_HINT}</p>
      <form
        onSubmit={onSubmit}
        className="mb-4 grid grid-cols-1 gap-3 border-b border-line pb-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <SelectField
          label={ACCOUNTING_TEXT.KIND}
          options={KIND_OPTIONS}
          value={kind}
          onChange={event =>
            setKind(event.target.value as AccountingMappingKind)
          }
        />
        <TextField
          label={ACCOUNTING_TEXT.LOCAL_KEY}
          dir="ltr"
          value={localKey}
          maxLength={CODE_MAX_LENGTH}
          onChange={event => setLocalKey(event.target.value)}
          required
        />
        <TextField
          label={ACCOUNTING_TEXT.EXTERNAL_CODE}
          dir="ltr"
          value={externalCode}
          maxLength={CODE_MAX_LENGTH}
          onChange={event => setExternalCode(event.target.value)}
          required
        />
        <TextField
          label={ACCOUNTING_TEXT.LABEL}
          value={label}
          maxLength={LABEL_MAX_LENGTH}
          onChange={event => setLabel(event.target.value)}
        />
        <div className="flex justify-end sm:col-span-2 lg:col-span-4">
          <Button type="submit" variant="secondary" isBusy={mappings.isSaving}>
            {ACCOUNTING_TEXT.ADD_MAPPING}
          </Button>
        </div>
      </form>
      {mappings.saveError ? <ErrorNote text={mappings.saveError} /> : null}
      {mappings.isLoading ? <LoadingRows /> : null}
      {mappings.hasError ? (
        <ErrorNote text={ACCOUNTING_TEXT.LOAD_ERROR} />
      ) : null}
      {!mappings.isLoading && mappings.mappings.length === 0 ? (
        <EmptyState text={ACCOUNTING_TEXT.EMPTY_MAPPINGS} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {mappings.mappings.map(mapping => (
          <li
            key={mapping.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div className="min-w-0">
              <p>
                <span className="font-bold">
                  {MAPPING_KIND_LABELS[mapping.kind]}
                </span>{' '}
                <span dir="ltr">{mapping.localKey}</span> {COMMON_TEXT.ARROW_TO}{' '}
                <span dir="ltr" className="font-bold">
                  {mapping.externalCode}
                </span>
              </p>
              {mapping.label ? (
                <p className="text-xs text-muted">{mapping.label}</p>
              ) : null}
            </div>
            <Button
              variant="ghost"
              aria-label={ACCOUNTING_TEXT.DELETE_MAPPING(mapping.externalCode)}
              isBusy={mappings.removingId === mapping.id}
              onClick={() => mappings.remove(mapping.id)}
            >
              {ACCOUNTING_TEXT.DELETE}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
