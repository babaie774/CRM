'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PACKAGE_LABELS } from '@/shared/constants/subscription-labels';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type {
  PackageKey,
  SavePlanInput,
  SubscriptionPlan,
} from '../hooks/types';

import { toNumber } from './vendor-ui';

const PACKAGES = Object.keys(PACKAGE_LABELS) as PackageKey[];

const EMPTY_PLAN: SavePlanInput = {
  code: '',
  name: '',
  description: null,
  packages: ['core'],
  maxUsers: 5,
  maxStorageMb: 1024,
  maxSmsPerMonth: 1000,
  monthlyPrice: 0,
  yearlyPrice: 0,
  trialDays: 14,
  isActive: true,
};

type NumberKey =
  | 'maxUsers'
  | 'maxStorageMb'
  | 'maxSmsPerMonth'
  | 'monthlyPrice'
  | 'yearlyPrice'
  | 'trialDays';

const NUMBER_FIELDS: [NumberKey, string][] = [
  ['maxUsers', TEXT.MAX_USERS],
  ['maxStorageMb', TEXT.MAX_STORAGE],
  ['maxSmsPerMonth', TEXT.MAX_SMS],
  ['monthlyPrice', TEXT.MONTHLY],
  ['yearlyPrice', TEXT.YEARLY],
  ['trialDays', TEXT.PLAN_TRIAL],
];

/** Create or edit one plan: packages, limits, prices, trial (29.01). */
export function PlanForm({
  plan,
  isSaving,
  error,
  onSave,
}: {
  plan: SubscriptionPlan | null;
  isSaving: boolean;
  error?: string;
  onSave: (input: SavePlanInput & { id?: string }) => void;
}) {
  const [form, setForm] = useState<SavePlanInput>(plan ?? EMPTY_PLAN);
  const [numbers, setNumbers] = useState(
    Object.fromEntries(
      NUMBER_FIELDS.map(([key]) => [key, String((plan ?? EMPTY_PLAN)[key])])
    ) as Record<NumberKey, string>
  );
  const togglePackage = (key: PackageKey, isOn: boolean) =>
    setForm(current => ({
      ...current,
      packages: isOn
        ? [...current.packages, key]
        : current.packages.filter(item => item !== key),
    }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Object.fromEntries(
      NUMBER_FIELDS.map(([key]) => [key, toNumber(numbers[key])])
    ) as Record<NumberKey, number>;
    onSave({ ...form, ...parsed, id: plan?.id });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.CODE}
        dir="ltr"
        required
        value={form.code}
        onChange={event => setForm({ ...form, code: event.target.value })}
      />
      <TextField
        label={TEXT.PLAN_NAME}
        required
        value={form.name}
        onChange={event => setForm({ ...form, name: event.target.value })}
      />
      <TextField
        label={TEXT.DESCRIPTION}
        value={form.description ?? ''}
        onChange={event =>
          setForm({ ...form, description: event.target.value || null })
        }
      />
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-2 text-sm text-muted">{TEXT.PACKAGES}</legend>
        {PACKAGES.map(key => (
          <CheckboxField
            key={key}
            label={PACKAGE_LABELS[key]}
            checked={form.packages.includes(key)}
            onChange={isOn => togglePackage(key, isOn)}
          />
        ))}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        {NUMBER_FIELDS.map(([key, label]) => (
          <TextField
            key={key}
            label={label}
            type="number"
            min={0}
            inputMode="numeric"
            value={numbers[key]}
            onChange={event =>
              setNumbers({ ...numbers, [key]: event.target.value })
            }
          />
        ))}
      </div>
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={form.isActive}
        onChange={isActive => setForm({ ...form, isActive })}
      />
      <FormFooter label={TEXT.SAVE} isSaving={isSaving} error={error} />
    </form>
  );
}
