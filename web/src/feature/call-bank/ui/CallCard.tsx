'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { KeyHints } from '@/shared/components/base/KeyHints';
import { Panel } from '@/shared/components/base/Panel';
import { useResultKeys } from '@/shared/hooks/useResultKeys';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  CALL_BANK_TEXT as TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/call-bank-text';
import type { BankRecordDetail } from '../hooks/types';
import type { useCallQueue } from '../hooks/useCallQueue';

import { ErrorLine, Facts, linkClass, Note } from './call-bank-ui';

type Queue = ReturnType<typeof useCallQueue>;

interface CallCardProps {
  detail: BankRecordDetail;
  result: Queue['result'];
  release: Queue['release'];
}

/** The locked number: who it is, the list's fields, the result codes and history. */
export function CallCard({ detail, result, release }: CallCardProps) {
  const { record, list, attempts } = detail;
  const [data, setData] = useState<Record<string, string>>(record.data);
  const [name, setName] = useState(record.name ?? '');
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const formRef = useResultKeys(
    list.codes.map(item => item.key),
    setCode
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!code) return;
    result.run({
      id: record.id,
      code,
      note: note.trim() || undefined,
      data,
      name: name.trim() || undefined,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Panel
        title={`${list.name}${TEXT.SEPARATOR}${TEXT.ROUND} ${formatNumber(record.round)}`}
      >
        {detail.isMine ? null : <Note>{TEXT.NOT_MINE}</Note>}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <a
            href={`tel:${record.phone}`}
            dir="ltr"
            className={`${linkClass} text-lg font-bold`}
          >
            {record.phone}
          </a>
          <Chip
            label={STATUS_LABELS[record.status]}
            tone={STATUS_TONES[record.status]}
          />
        </div>
        <Facts
          items={[
            [TEXT.CITY, record.city ?? TEXT.NO_VALUE],
            [
              TEXT.PARENT_PHONE,
              record.parentPhone ? (
                <a
                  href={`tel:${record.parentPhone}`}
                  dir="ltr"
                  className={linkClass}
                >
                  {record.parentPhone}
                </a>
              ) : (
                TEXT.NO_VALUE
              ),
            ],
            [TEXT.ATTEMPTS, formatNumber(record.attempts)],
            [
              TEXT.LOCKED_UNTIL,
              record.lockedUntil
                ? formatDateTime(record.lockedUntil)
                : TEXT.NO_VALUE,
            ],
          ]}
        />
        <form
          ref={formRef}
          onSubmit={submit}
          className="mt-4 flex flex-col gap-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.NAME}
              value={name}
              onChange={event => setName(event.target.value)}
            />
            {list.fields.map(field => (
              <TextField
                key={field.key}
                label={field.isRequired ? `${field.label} *` : field.label}
                value={data[field.key] ?? ''}
                onChange={event =>
                  setData({ ...data, [field.key]: event.target.value })
                }
              />
            ))}
          </div>
          <SelectField
            label={TEXT.RESULT}
            placeholder={TEXT.RESULT_PICK}
            options={list.codes.map(item => ({
              value: item.key,
              label: item.label,
            }))}
            value={code}
            required
            onChange={event => setCode(event.target.value)}
          />
          <KeyHints labels={list.codes.map(item => item.label)} />
          <TextAreaField
            label={TEXT.NOTE}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          <FormFooter
            label={TEXT.SAVE_RESULT}
            isSaving={result.isBusy}
            error={result.error}
          />
        </form>
        <div className="mt-3 flex flex-col items-start gap-2 border-t border-line pt-3">
          <Button
            variant="ghost"
            isBusy={release.isBusy}
            onClick={() => release.run(record.id)}
          >
            {TEXT.RELEASE}
          </Button>
          <ErrorLine text={release.error} />
        </div>
      </Panel>
      <Panel title={TEXT.HISTORY}>
        {attempts.length === 0 ? (
          <p className="text-sm text-muted">{TEXT.HISTORY_EMPTY}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {attempts.map(attempt => (
              <li
                key={`${attempt.at}-${attempt.code}`}
                className="border-b border-line pb-2 text-sm last:border-0"
              >
                <p className="font-bold">{attempt.codeLabel}</p>
                <p className="text-xs text-muted">
                  {[
                    formatDateTime(attempt.at),
                    attempt.userName ?? TEXT.NO_VALUE,
                    `${TEXT.ROUND} ${formatNumber(attempt.round)}`,
                  ].join(TEXT.SEPARATOR)}
                </p>
                {attempt.note ? <p className="mt-1">{attempt.note}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
