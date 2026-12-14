'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { formatNumber } from '@/shared/utils/format';

import { CALL_BANK_TEXT as TEXT } from '../constants/call-bank-text';
import type { CallList, ImportRowInput } from '../hooks/types';
import { useCsvImport } from '../hooks/useCsvImport';

import { ErrorLine, Facts, Note } from './call-bank-ui';
import { parseCsv } from '@/shared/utils/csv';

const BASE_TARGETS = ['phone', 'name', 'parentPhone', 'city'] as const;
type BaseTarget = (typeof BASE_TARGETS)[number];

const BASE_LABELS: Record<BaseTarget, string> = {
  phone: TEXT.PHONE,
  name: TEXT.NAME,
  parentPhone: TEXT.PARENT_PHONE,
  city: TEXT.CITY,
};

const cellOf = (cells: string[], column: string | undefined) =>
  column === undefined || column === ''
    ? ''
    : (cells[Number(column)] ?? '').trim();

const toRow = (
  cells: string[],
  mapping: Record<string, string>,
  list: CallList
): ImportRowInput => ({
  phone: cellOf(cells, mapping.phone),
  name: cellOf(cells, mapping.name) || null,
  parentPhone: cellOf(cells, mapping.parentPhone) || null,
  city: cellOf(cells, mapping.city) || null,
  data: Object.fromEntries(
    list.fields
      .map(field => [field.key, cellOf(cells, mapping[`f:${field.key}`])])
      .filter(([, value]) => value)
  ),
});

/** Reads a CSV in the browser, maps its columns and sends it in chunks (27.03). */
export function ImportPanel({ list }: { list: CallList }) {
  const importer = useCsvImport(list.id);
  const [head, setHead] = useState<string[]>([]);
  const [body, setBody] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | undefined>();

  const read = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const rows = parseCsv(await file.text());
    setProblem(rows.length < 2 ? TEXT.FILE_EMPTY : undefined);
    setHead(rows[0] ?? []);
    setBody(rows.slice(1));
    setMapping({});
  };

  const start = (event: FormEvent) => {
    event.preventDefault();
    if (!mapping.phone) {
      setProblem(TEXT.PHONE_REQUIRED);
      return;
    }
    setProblem(undefined);
    void importer.run(body.map(cells => toRow(cells, mapping, list)));
  };

  const columns = [
    { value: '', label: TEXT.NO_COLUMN },
    ...head.map((name, index) => ({
      value: String(index),
      label: name || `${TEXT.COLUMN_FOR} ${formatNumber(index + 1)}`,
    })),
  ];
  const targets: [string, string][] = [
    ...BASE_TARGETS.map((key): [string, string] => [key, BASE_LABELS[key]]),
    ...list.fields.map((field): [string, string] => [
      `f:${field.key}`,
      field.label,
    ]),
  ];
  const result = importer.result;

  return (
    <Panel title={TEXT.IMPORT}>
      <form onSubmit={start} className="flex flex-col gap-3">
        <Note>{TEXT.IMPORT_HINT}</Note>
        <TextField
          label={TEXT.FILE}
          type="file"
          accept=".csv,text/csv"
          onChange={read}
        />
        {head.length > 0 ? (
          <>
            <p className="text-sm text-muted">
              {`${formatNumber(body.length)} ${TEXT.FILE_ROWS}`}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {targets.map(([key, label]) => (
                <SelectField
                  key={key}
                  label={`${TEXT.COLUMN_FOR} ${label}`}
                  options={columns}
                  value={mapping[key] ?? ''}
                  onChange={event =>
                    setMapping({ ...mapping, [key]: event.target.value })
                  }
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" isBusy={importer.isRunning}>
                {TEXT.START_IMPORT}
              </Button>
              {importer.isRunning ? (
                <span role="status" className="text-sm text-muted">
                  {`${TEXT.IMPORTING}: ${formatNumber(importer.sent)} / ${formatNumber(body.length)}`}
                </span>
              ) : null}
            </div>
          </>
        ) : null}
        <ErrorLine text={problem ?? importer.error} />
        {result ? (
          <div role="status" className="flex flex-col gap-2">
            <p className="text-sm font-bold">{TEXT.IMPORT_DONE}</p>
            <Facts
              items={[
                [TEXT.INSERTED, formatNumber(result.inserted)],
                [TEXT.DUPLICATES, formatNumber(result.duplicates)],
                [TEXT.INVALID, formatNumber(result.invalid)],
                [TEXT.BLOCKED, formatNumber(result.blocked)],
              ]}
            />
          </div>
        ) : null}
      </form>
    </Panel>
  );
}
