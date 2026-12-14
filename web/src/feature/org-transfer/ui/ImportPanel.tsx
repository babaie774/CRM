'use client';

import { useState, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { TRANSFER_TEXT as TEXT } from '../constants/org-transfer-text';
import type { OrgTransferState } from '../hooks/useOrgTransfer';

export function ImportPanel({ state }: { state: OrgTransferState['preview'] }) {
  const [file, setFile] = useState<File | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [note, setNote] = useState<string | undefined>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setNote(TEXT.FILE_REQUIRED);
      return;
    }
    setNote(undefined);
    state.run(file, passphrase);
  };

  return (
    <Panel title={TEXT.IMPORT}>
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <p role="note" className="text-sm text-danger">
          {TEXT.IMPORT_WARNING}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.FILE}
            type="file"
            accept=".crmx,application/octet-stream"
            error={note}
            onChange={event => setFile(event.target.files?.[0] ?? null)}
          />
          <TextField
            label={TEXT.PASSPHRASE}
            type="password"
            autoComplete="off"
            required
            minLength={8}
            value={passphrase}
            onChange={event => setPassphrase(event.target.value)}
          />
        </div>
        <FormFooter
          label={TEXT.SHOW_PREVIEW}
          isSaving={state.isBusy}
          error={state.error}
        />
      </form>
    </Panel>
  );
}
