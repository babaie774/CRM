'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { FINANCE_TEXT as TEXT } from '../constants/finance-text';
import type { FinanceSettings } from '../hooks/types';
import type { useFinanceSettings } from '../hooks/useFinanceSettings';

import { Hint } from './finance-ui';

type TextKey =
  | 'legalName'
  | 'economicCode'
  | 'nationalId'
  | 'registrationNo'
  | 'postalCode'
  | 'phone'
  | 'address'
  | 'invoiceFooter'
  | 'merchantId'
  | 'taxMemoryId'
  | 'taxServiceId'
  | 'taxBridgeUrl';

const SELLER_FIELDS: { key: TextKey; label: string; isLtr?: boolean }[] = [
  { key: 'legalName', label: TEXT.LEGAL_NAME },
  { key: 'economicCode', label: TEXT.ECONOMIC_CODE, isLtr: true },
  { key: 'nationalId', label: TEXT.NATIONAL_ID, isLtr: true },
  { key: 'registrationNo', label: TEXT.REGISTRATION_NO, isLtr: true },
  { key: 'postalCode', label: TEXT.POSTAL_CODE, isLtr: true },
  { key: 'phone', label: TEXT.PHONE, isLtr: true },
];

const TAX_FIELDS: { key: TextKey; label: string }[] = [
  { key: 'taxMemoryId', label: TEXT.TAX_MEMORY_ID },
  { key: 'taxServiceId', label: TEXT.TAX_SERVICE_ID },
  { key: 'taxBridgeUrl', label: TEXT.TAX_BRIDGE_URL },
];

const valuesOf = (settings: FinanceSettings): Record<TextKey, string> => ({
  legalName: settings.legalName ?? '',
  economicCode: settings.economicCode ?? '',
  nationalId: settings.nationalId ?? '',
  registrationNo: settings.registrationNo ?? '',
  postalCode: settings.postalCode ?? '',
  phone: settings.phone ?? '',
  address: settings.address ?? '',
  invoiceFooter: settings.invoiceFooter ?? '',
  merchantId: settings.merchantId ?? '',
  taxMemoryId: settings.taxMemoryId ?? '',
  taxServiceId: settings.taxServiceId ?? '',
  taxBridgeUrl: settings.taxBridgeUrl ?? '',
});

interface FinanceSettingsFormProps {
  initial: FinanceSettings;
  canEdit: boolean;
  isSaved: boolean;
  save: ReturnType<typeof useFinanceSettings>['save'];
}

export function FinanceSettingsForm({
  initial,
  canEdit,
  isSaved,
  save,
}: FinanceSettingsFormProps) {
  const [values, setValues] = useState(() => valuesOf(initial));
  const [isTaxEnabled, setIsTaxEnabled] = useState(initial.isTaxEnabled);
  const [token, setToken] = useState('');

  const field = (key: TextKey, label: string, isLtr = false) => (
    <TextField
      key={key}
      label={label}
      dir={isLtr ? 'ltr' : undefined}
      value={values[key]}
      disabled={!canEdit}
      onChange={event => setValues({ ...values, [key]: event.target.value })}
    />
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()])
    );
    save.run(
      {
        ...trimmed,
        isTaxEnabled,
        taxBridgeToken: token.trim() || undefined,
      },
      () => setToken('')
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.SELLER}>
        <div className="grid gap-3 sm:grid-cols-2">
          {SELLER_FIELDS.map(item => field(item.key, item.label, item.isLtr))}
          <div className="sm:col-span-2">
            <TextAreaField
              label={TEXT.ADDRESS}
              value={values.address}
              disabled={!canEdit}
              onChange={event =>
                setValues({ ...values, address: event.target.value })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <TextAreaField
              label={TEXT.FOOTER}
              value={values.invoiceFooter}
              disabled={!canEdit}
              onChange={event =>
                setValues({ ...values, invoiceFooter: event.target.value })
              }
            />
          </div>
        </div>
      </Panel>
      <Panel title={TEXT.ONLINE_PAY}>
        <div className="flex flex-col gap-3">
          {field('merchantId', TEXT.MERCHANT_ID, true)}
          <Hint>
            {initial.isOnlinePaymentReady
              ? TEXT.ONLINE_READY
              : TEXT.ONLINE_NOT_READY}
          </Hint>
        </div>
      </Panel>
      <Panel title={TEXT.TAX}>
        <div className="flex flex-col gap-3">
          {canEdit ? (
            <CheckboxField
              label={TEXT.TAX_ENABLED}
              checked={isTaxEnabled}
              onChange={setIsTaxEnabled}
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            {TAX_FIELDS.map(item => field(item.key, item.label, true))}
            {canEdit ? (
              <TextField
                label={TEXT.TAX_BRIDGE_TOKEN}
                type="password"
                dir="ltr"
                autoComplete="off"
                hint={
                  initial.hasTaxBridgeToken ? TEXT.TAX_TOKEN_SAVED : undefined
                }
                value={token}
                onChange={event => setToken(event.target.value)}
              />
            ) : null}
          </div>
          <Hint>
            {initial.isTaxReady ? TEXT.TAX_READY : TEXT.TAX_NOT_READY}
          </Hint>
        </div>
      </Panel>
      {isSaved && !save.isBusy ? (
        <p role="status" className="text-sm">
          {TEXT.SAVED}
        </p>
      ) : null}
      {canEdit ? (
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
      ) : null}
    </form>
  );
}
