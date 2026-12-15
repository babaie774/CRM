'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { LICENSE_TEXT as TEXT } from '../constants/installation-text';
import type { LicensePageState } from '../hooks/useLicensePage';

/** Reads a signed file (a small JSON text) and sends its text. */
export function SignedFileForm({
  title,
  label,
  hint,
  button,
  action,
}: {
  title: string;
  label: string;
  hint: string;
  button: string;
  action: LicensePageState['upload'];
}) {
  const [content, setContent] = useState('');
  const [fileKey, setFileKey] = useState(0);
  const [note, setNote] = useState<string | undefined>();

  const read = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setNote(undefined);
    setContent(file ? await file.text() : '');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!content) {
      setNote(TEXT.FILE_REQUIRED);
      return;
    }
    action.run(content, () => {
      setContent('');
      setFileKey(key => key + 1);
      setNote(TEXT.SAVED);
    });
  };

  return (
    <Panel title={title}>
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <TextField
          key={fileKey}
          label={label}
          hint={hint}
          type="file"
          accept=".crmlic,.json,application/json,text/plain"
          onChange={event => void read(event)}
        />
        {note ? (
          <p role="status" className="text-sm text-muted">
            {note}
          </p>
        ) : null}
        <FormFooter
          label={button}
          isSaving={action.isBusy}
          error={action.error}
        />
      </form>
    </Panel>
  );
}
