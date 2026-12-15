'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import {
  KIND_LABELS,
  LEAD_SOURCES_TEXT as TEXT,
} from '../constants/lead-sources-text';
import type { LeadSource, LeadSourceKind } from '../hooks/types';
import type { LeadSourcesState } from '../hooks/useLeadSources';

const KIND_OPTIONS = Object.entries(KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const NAME_MAX = 80;
const SECRET_MAX = 500;

interface EditorProps {
  source: LeadSource | null;
  save: LeadSourcesState['save'];
  onDone: () => void;
}

const SECRET_FIELDS = {
  sharedSecret: { label: TEXT.SHARED_SECRET, saved: 'hasSharedSecret' },
  appSecret: { label: TEXT.APP_SECRET, saved: 'hasAppSecret' },
  verifyToken: { label: TEXT.VERIFY_TOKEN, saved: 'hasVerifyToken' },
  pageAccessToken: { label: TEXT.PAGE_TOKEN, saved: 'hasPageAccessToken' },
} as const;

type SecretKey = keyof typeof SECRET_FIELDS;

const secretsFor = (kind: LeadSourceKind): SecretKey[] =>
  kind === 'instagram'
    ? ['appSecret', 'verifyToken', 'pageAccessToken']
    : ['sharedSecret'];

const hintFor = (key: SecretKey, source: LeadSource | null) => {
  if (source?.[SECRET_FIELDS[key].saved]) return TEXT.SAVED_SECRET;
  return key === 'sharedSecret' ? TEXT.SHARED_HINT : undefined;
};

/** New or changed lead source; secrets left empty keep the saved ones. */
export function LeadSourceEditor({ source, save, onDone }: EditorProps) {
  const [name, setName] = useState(source?.name ?? '');
  const [kind, setKind] = useState<LeadSourceKind>(source?.kind ?? 'divar');
  const [isActive, setIsActive] = useState(source?.isActive ?? true);
  const [secrets, setSecrets] = useState<Partial<Record<SecretKey, string>>>(
    {}
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const given = Object.fromEntries(
      secretsFor(kind)
        .map(key => [key, secrets[key]?.trim()])
        .filter(([, value]) => value)
    );
    save.run(
      { id: source?.id, body: { name: name.trim(), kind, isActive, ...given } },
      onDone
    );
  };

  return (
    <Panel title={source ? source.name : TEXT.NEW}>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.NAME}
            hint={TEXT.NAME_HINT}
            value={name}
            required
            maxLength={NAME_MAX}
            onChange={event => setName(event.target.value)}
          />
          <SelectField
            label={TEXT.KIND}
            options={KIND_OPTIONS}
            value={kind}
            disabled={Boolean(source)}
            onChange={event => setKind(event.target.value as LeadSourceKind)}
          />
        </div>
        <p className="text-sm text-muted">
          {kind === 'instagram' ? TEXT.META_HINT : TEXT.MARKETPLACE_HINT}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {secretsFor(kind).map(key => (
            <TextField
              key={key}
              label={SECRET_FIELDS[key].label}
              hint={hintFor(key, source)}
              type="password"
              autoComplete="new-password"
              dir="ltr"
              maxLength={SECRET_MAX}
              value={secrets[key] ?? ''}
              onChange={event =>
                setSecrets(current => ({ ...current, [key]: event.target.value }))
              }
            />
          ))}
        </div>
        <CheckboxField
          label={TEXT.IS_ACTIVE}
          checked={isActive}
          onChange={setIsActive}
        />
        <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onDone}>
            {TEXT.CANCEL}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
