'use client';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';

import {
  CALL_BANK_TEXT as TEXT,
  EFFECT_LABELS,
  type CodeEffect,
} from '../constants/call-bank-text';
import type { CallListField } from '../hooks/types';

import { nextKey, type CodeRow } from './list-form-model';

const MAX_FIELDS = 20;
const MAX_CODES = 30;
const EFFECTS = Object.keys(EFFECT_LABELS) as CodeEffect[];

const replace = <T,>(rows: T[], index: number, row: T): T[] =>
  rows.map((current, at) => (at === index ? row : current));

const without = <T,>(rows: T[], index: number): T[] =>
  rows.filter((_, at) => at !== index);

interface FieldsEditorProps {
  fields: CallListField[];
  onChange: (fields: CallListField[]) => void;
}

export function FieldsEditor({ fields, onChange }: FieldsEditorProps) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-bold">{TEXT.FIELDS}</legend>
      <p className="text-xs text-muted">{TEXT.FIELDS_HINT}</p>
      {fields.map((field, index) => (
        <div
          key={field.key}
          className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
        >
          <TextField
            label={TEXT.FIELD_LABEL}
            value={field.label}
            required
            maxLength={60}
            onChange={event =>
              onChange(
                replace(fields, index, { ...field, label: event.target.value })
              )
            }
          />
          <CheckboxField
            label={TEXT.REQUIRED}
            checked={field.isRequired}
            onChange={checked =>
              onChange(
                replace(fields, index, { ...field, isRequired: checked })
              )
            }
          />
          <Button
            variant="ghost"
            onClick={() => onChange(without(fields, index))}
          >
            {TEXT.REMOVE}
          </Button>
        </div>
      ))}
      {fields.length < MAX_FIELDS ? (
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              onChange([
                ...fields,
                { key: nextKey('field', fields), label: '', isRequired: false },
              ])
            }
          >
            {TEXT.ADD_FIELD}
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}

interface CodesEditorProps {
  codes: CodeRow[];
  onChange: (codes: CodeRow[]) => void;
}

export function CodesEditor({ codes, onChange }: CodesEditorProps) {
  const set = (index: number, changes: Partial<CodeRow>) =>
    onChange(replace(codes, index, { ...codes[index], ...changes }));

  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-bold">{TEXT.CODES}</legend>
      {codes.map((code, index) => (
        <div
          key={code.key}
          className="grid grid-cols-1 items-end gap-2 border-b border-line pb-3 last:border-0 sm:grid-cols-2"
        >
          <TextField
            label={TEXT.CODE_LABEL}
            value={code.label}
            required
            maxLength={60}
            onChange={event => set(index, { label: event.target.value })}
          />
          <SelectField
            label={TEXT.CODE_EFFECT}
            options={EFFECTS.map(effect => ({
              value: effect,
              label: EFFECT_LABELS[effect],
            }))}
            value={code.effect}
            onChange={event =>
              set(index, { effect: event.target.value as CodeEffect })
            }
          />
          <TextField
            label={TEXT.RETRY_HOURS}
            type="number"
            min={1}
            disabled={code.effect !== 'retry'}
            value={code.retryInHours}
            onChange={event => set(index, { retryInHours: event.target.value })}
          />
          <TextField
            label={TEXT.TASK_DAYS}
            type="number"
            min={0}
            max={90}
            value={code.taskInDays}
            onChange={event => set(index, { taskInDays: event.target.value })}
          />
          <Button
            variant="ghost"
            className="justify-self-start"
            onClick={() => onChange(without(codes, index))}
          >
            {TEXT.REMOVE}
          </Button>
        </div>
      ))}
      {codes.length < MAX_CODES ? (
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              onChange([
                ...codes,
                {
                  key: nextKey('code', codes),
                  label: '',
                  effect: 'none',
                  retryInHours: '',
                  taskInDays: '',
                },
              ])
            }
          >
            {TEXT.ADD_CODE}
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}
