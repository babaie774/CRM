'use client';

import { useState, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { formatNumber } from '@/shared/utils/format';

import {
  ROWS_AND_FILES,
  TRANSFER_TEXT as TEXT,
} from '../constants/org-transfer-text';
import type { OrgTransferState } from '../hooks/useOrgTransfer';

const linkClass =
  'inline-flex min-h-9 w-fit items-center rounded-md bg-sidebar px-4 text-sm font-bold text-sidebar-text hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function ExportPanel({ state }: { state: OrgTransferState['export'] }) {
  const [password, setPassword] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [again, setAgain] = useState('');
  const mismatch = again !== '' && again !== passphrase;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mismatch) return;
    state.run({ password, passphrase }, () => {
      setPassword('');
      setAgain('');
    });
  };

  return (
    <Panel title={TEXT.EXPORT}>
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <p className="text-sm text-muted">{TEXT.EXPORT_HINT}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label={TEXT.PASSWORD}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          <TextField
            label={TEXT.PASSPHRASE}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={passphrase}
            onChange={event => setPassphrase(event.target.value)}
          />
          <TextField
            label={TEXT.PASSPHRASE_AGAIN}
            type="password"
            autoComplete="new-password"
            required
            value={again}
            error={mismatch ? TEXT.PASSPHRASE_MISMATCH : undefined}
            onChange={event => setAgain(event.target.value)}
          />
        </div>
        <FormFooter
          label={TEXT.MAKE_EXPORT}
          isSaving={state.isBusy}
          error={state.error}
        />
      </form>
      {state.result && state.downloadUrl ? (
        <div role="status" className="mt-4 flex flex-col gap-2">
          <p className="text-sm font-bold">{TEXT.EXPORT_READY}</p>
          <p className="text-sm text-muted">
            {ROWS_AND_FILES(
              formatNumber(state.result.rows),
              formatNumber(state.result.files)
            )}
          </p>
          <a
            className={linkClass}
            href={state.downloadUrl}
            download={state.result.fileName}
          >
            {TEXT.DOWNLOAD}
          </a>
          <p className="text-xs text-muted">{TEXT.DOWNLOAD_NOTE}</p>
        </div>
      ) : null}
    </Panel>
  );
}
