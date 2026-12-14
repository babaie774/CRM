'use client';

import { useState, type FormEvent } from 'react';

import type {
  AccountingConnection,
  AccountingCurrency,
  AccountingOwner,
  AccountingOwnership,
  AccountingProvider,
  AccountingRounding,
  SaveAccountingConnectionInput,
} from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  ACCOUNTING_TEXT,
  CURRENCY_LABELS,
  OWNER_LABELS,
  PROVIDER_LABELS,
  NAME_MAX_LENGTH,
  ROUNDING_LABELS,
  TOKEN_MAX_LENGTH,
  URL_MAX_LENGTH,
} from '../constants/accounting-text';
import { useAccountingConnection } from '../hooks/useAccounting';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const DEFAULT_OWNERSHIP: AccountingOwnership = {
  counterparty: 'crm',
  product: 'crm',
  payment: 'crm',
};
const OWNERSHIP_FIELDS: { key: keyof AccountingOwnership; label: string }[] = [
  { key: 'counterparty', label: ACCOUNTING_TEXT.OWNER_COUNTERPARTY },
  { key: 'product', label: ACCOUNTING_TEXT.OWNER_PRODUCT },
  { key: 'payment', label: ACCOUNTING_TEXT.OWNER_PAYMENT },
];

interface ConnectionFormProps {
  connection: AccountingConnection | null;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (input: SaveAccountingConnectionInput) => void;
}

function ConnectionForm({
  connection,
  canEdit,
  isSaving,
  onSave,
}: ConnectionFormProps) {
  const [name, setName] = useState(
    connection?.name ?? ACCOUNTING_TEXT.DEFAULT_NAME
  );
  const [provider, setProvider] = useState<AccountingProvider>(
    connection?.provider ?? 'file'
  );
  const [baseUrl, setBaseUrl] = useState(connection?.baseUrl ?? '');
  const [apiToken, setApiToken] = useState('');
  const [removeToken, setRemoveToken] = useState(false);
  const [currency, setCurrency] = useState<AccountingCurrency>(
    connection?.currency ?? 'IRR'
  );
  const [rounding, setRounding] = useState<AccountingRounding>(
    connection?.rounding ?? 'half_up'
  );
  const [isActive, setIsActive] = useState(connection?.isActive ?? true);
  const [ownership, setOwnership] = useState<AccountingOwnership>(
    connection?.ownership ?? DEFAULT_OWNERSHIP
  );
  const isApi = provider === 'http_json';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const token = removeToken ? '' : apiToken.trim() || undefined;
    onSave({
      name: name.trim(),
      provider,
      isActive,
      baseUrl: isApi ? baseUrl.trim() : null,
      apiToken: isApi ? token : undefined,
      currency,
      rounding,
      ownership,
    });
    setApiToken('');
    setRemoveToken(false);
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <fieldset disabled={!canEdit} className="contents">
        <TextField
          label={ACCOUNTING_TEXT.NAME}
          value={name}
          maxLength={NAME_MAX_LENGTH}
          onChange={event => setName(event.target.value)}
          required
        />
        <SelectField
          label={ACCOUNTING_TEXT.PROVIDER}
          options={toOptions(PROVIDER_LABELS)}
          value={provider}
          onChange={event =>
            setProvider(event.target.value as AccountingProvider)
          }
        />
        {isApi ? (
          <>
            <TextField
              label={ACCOUNTING_TEXT.BASE_URL}
              type="url"
              dir="ltr"
              value={baseUrl}
              maxLength={URL_MAX_LENGTH}
              onChange={event => setBaseUrl(event.target.value)}
              required
            />
            <TextField
              label={ACCOUNTING_TEXT.API_TOKEN}
              type="password"
              dir="ltr"
              autoComplete="off"
              value={apiToken}
              maxLength={TOKEN_MAX_LENGTH}
              disabled={removeToken}
              hint={
                connection?.hasToken
                  ? ACCOUNTING_TEXT.TOKEN_KEPT
                  : ACCOUNTING_TEXT.TOKEN_EMPTY
              }
              onChange={event => setApiToken(event.target.value)}
            />
            {connection?.hasToken ? (
              <label className="flex min-h-6 items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={removeToken}
                  onChange={event => setRemoveToken(event.target.checked)}
                  className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
                />
                {ACCOUNTING_TEXT.REMOVE_TOKEN}
              </label>
            ) : null}
          </>
        ) : null}
        <SelectField
          label={ACCOUNTING_TEXT.CURRENCY}
          options={toOptions(CURRENCY_LABELS)}
          value={currency}
          onChange={event =>
            setCurrency(event.target.value as AccountingCurrency)
          }
        />
        <SelectField
          label={ACCOUNTING_TEXT.ROUNDING}
          options={toOptions(ROUNDING_LABELS)}
          value={rounding}
          onChange={event =>
            setRounding(event.target.value as AccountingRounding)
          }
        />
        <fieldset className="flex flex-col gap-2 sm:col-span-2">
          <legend className="text-sm font-bold">
            {ACCOUNTING_TEXT.OWNERSHIP}
          </legend>
          <p className="text-xs text-muted">{ACCOUNTING_TEXT.OWNERSHIP_HINT}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {OWNERSHIP_FIELDS.map(field => (
              <SelectField
                key={field.key}
                label={field.label}
                options={toOptions(OWNER_LABELS)}
                value={ownership[field.key]}
                onChange={event =>
                  setOwnership(current => ({
                    ...current,
                    [field.key]: event.target.value as AccountingOwner,
                  }))
                }
              />
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-6 items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isActive}
            onChange={event => setIsActive(event.target.checked)}
            className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
          />
          {ACCOUNTING_TEXT.IS_ACTIVE}
        </label>
      </fieldset>
      {canEdit ? (
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" isBusy={isSaving}>
            {ACCOUNTING_TEXT.SAVE}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted sm:col-span-2">
          {ACCOUNTING_TEXT.OWNER_ONLY}
        </p>
      )}
    </form>
  );
}

export function ConnectionPanel({ canEdit }: { canEdit: boolean }) {
  const state = useAccountingConnection();
  return (
    <Panel title={ACCOUNTING_TEXT.CONNECTION}>
      <p className="mb-3 text-sm text-muted">
        {ACCOUNTING_TEXT.CONNECTION_HINT}
      </p>
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={ACCOUNTING_TEXT.LOAD_ERROR} /> : null}
      {!state.isLoading && !state.hasError ? (
        <ConnectionForm
          key={state.connection?.id ?? 'new'}
          connection={state.connection}
          canEdit={canEdit}
          isSaving={state.isSaving}
          onSave={state.save}
        />
      ) : null}
      {state.saveError ? <ErrorNote text={state.saveError} /> : null}
      {state.isSaved && !state.saveError ? (
        <p role="status" className="mt-2 text-sm text-good">
          {ACCOUNTING_TEXT.SAVED}
        </p>
      ) : null}
    </Panel>
  );
}
