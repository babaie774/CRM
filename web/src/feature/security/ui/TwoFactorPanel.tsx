'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { CopyField } from '@/shared/components/base/CopyField';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { SECURITY_TEXT as TEXT } from '../constants/security-text';
import type { SecuritySettingsState } from '../hooks/useSecuritySettings';

const CODE_PATTERN = '[0-9]{6}';

export function TwoFactorPanel({ state }: { state: SecuritySettingsState }) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const status = state.status;
  if (!status) return null;

  const enable = (event: FormEvent) => {
    event.preventDefault();
    state.enable.run(code.trim(), () => {
      setCode('');
      state.setup.reset();
    });
  };
  const disable = (event: FormEvent) => {
    event.preventDefault();
    state.disable.run(password, () => setPassword(''));
  };

  return (
    <Panel title={TEXT.TWO_FACTOR}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            label={status.isEnabled ? TEXT.STATUS_ON : TEXT.STATUS_OFF}
            tone={status.isEnabled ? 'good' : 'neutral'}
          />
          {status.isRequired && !status.isEnabled ? (
            <span className="text-sm text-danger">{TEXT.REQUIRED_FOR_ME}</span>
          ) : null}
        </div>
        <p className="text-sm text-muted">{TEXT.TWO_FACTOR_HINT}</p>
        {status.isEnabled ? (
          <form onSubmit={disable} className="flex max-w-sm flex-col gap-3">
            <p className="text-sm">{TEXT.DISABLE_HINT}</p>
            <TextField
              label={TEXT.PASSWORD}
              type="password"
              autoComplete="current-password"
              dir="ltr"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
            />
            <FormFooter
              label={TEXT.DISABLE}
              isSaving={state.disable.isBusy}
              error={state.disable.error}
            />
          </form>
        ) : state.setup.secret ? (
          <form onSubmit={enable} className="flex max-w-lg flex-col gap-3">
            <p className="text-sm">{TEXT.SETUP_STEP1}</p>
            <CopyField label={TEXT.SECRET} value={state.setup.secret.secret} />
            <a
              href={state.setup.secret.otpauthUrl}
              className="text-sm text-accent underline-offset-4 hover:underline"
            >
              {TEXT.LINK}
            </a>
            <p className="text-sm">{TEXT.SETUP_STEP2}</p>
            <TextField
              label={TEXT.CODE}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern={CODE_PATTERN}
              maxLength={6}
              dir="ltr"
              required
              value={code}
              onChange={event => setCode(event.target.value)}
            />
            <FormFooter
              label={TEXT.ENABLE}
              isSaving={state.enable.isBusy}
              error={state.enable.error}
            />
          </form>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <Button isBusy={state.setup.isBusy} onClick={state.setup.start}>
              {TEXT.START_SETUP}
            </Button>
            {state.setup.error ? (
              <p role="alert" className="text-sm text-danger">
                {state.setup.error}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </Panel>
  );
}
