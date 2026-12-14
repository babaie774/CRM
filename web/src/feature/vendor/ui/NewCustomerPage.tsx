'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type { IndustryKey } from '../hooks/types';
import { useNewCustomer } from '../hooks/useNewCustomer';

import { Note, toNumber } from './vendor-ui';

const PHONE_PATTERN = '09[0-9]{9}';
const SLUG_PATTERN = '[a-z0-9][a-z0-9\\-]{2,39}';
const PASSWORD_MIN = 8;
const industryOptions = (): { value: IndustryKey; label: string }[] => [
  { value: 'clinic', label: TEXT.INDUSTRY_CLINIC },
  { value: 'school', label: TEXT.INDUSTRY_SCHOOL },
  { value: 'call_center', label: TEXT.INDUSTRY_CALL_CENTER },
];

/** New customer setup: business, owner and trial in one step (29.04). */
export function NewCustomerPage() {
  const page = useNewCustomer();
  const [values, setValues] = useState({
    name: '',
    slug: '',
    contactPhone: '',
    planId: '',
    trialDays: '',
    ownerFullName: '',
    ownerPhone: '',
    ownerPassword: '',
  });
  const [industry, setIndustry] = useState<IndustryKey | ''>('');
  const [withSamples, setWithSamples] = useState(true);
  const set = (key: keyof typeof values) => (value: string) =>
    setValues(current => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.create.run({
      name: values.name.trim(),
      slug: values.slug.trim().toLowerCase(),
      contactPhone: values.contactPhone.trim(),
      planId: values.planId,
      trialDays: values.trialDays.trim()
        ? toNumber(values.trialDays)
        : undefined,
      ownerFullName: values.ownerFullName.trim(),
      ownerPhone: values.ownerPhone.trim(),
      ownerPassword: values.ownerPassword,
      industry: industry || undefined,
      withSamples: industry ? withSamples : undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.NEW_CUSTOMER} />
      <Note>{TEXT.NEW_HINT}</Note>
      {page.isLoading ? <LoadingRows /> : null}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Panel title={TEXT.NAME}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.BUSINESS_NAME}
              required
              maxLength={120}
              value={values.name}
              onChange={event => set('name')(event.target.value)}
            />
            <TextField
              label={TEXT.SLUG}
              required
              dir="ltr"
              pattern={SLUG_PATTERN}
              value={values.slug}
              onChange={event => set('slug')(event.target.value)}
            />
            <TextField
              label={TEXT.CONTACT_PHONE}
              required
              dir="ltr"
              inputMode="tel"
              pattern={PHONE_PATTERN}
              value={values.contactPhone}
              onChange={event => set('contactPhone')(event.target.value)}
            />
            <SelectField
              label={TEXT.PLAN}
              required
              placeholder={TEXT.CHOOSE_PLAN}
              options={page.plans.map(plan => ({
                value: plan.id,
                label: plan.name,
              }))}
              value={values.planId}
              onChange={event => set('planId')(event.target.value)}
            />
            <TextField
              label={TEXT.TRIAL_DAYS}
              type="number"
              min={0}
              max={90}
              hint={TEXT.TRIAL_DAYS_HINT}
              value={values.trialDays}
              onChange={event => set('trialDays')(event.target.value)}
            />
          </div>
        </Panel>
        <Panel title={TEXT.OWNER_NAME}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.OWNER_NAME}
              required
              maxLength={120}
              value={values.ownerFullName}
              onChange={event => set('ownerFullName')(event.target.value)}
            />
            <TextField
              label={TEXT.OWNER_PHONE}
              required
              dir="ltr"
              inputMode="tel"
              pattern={PHONE_PATTERN}
              value={values.ownerPhone}
              onChange={event => set('ownerPhone')(event.target.value)}
            />
            <TextField
              label={TEXT.OWNER_PASSWORD}
              required
              type="password"
              autoComplete="new-password"
              dir="ltr"
              minLength={PASSWORD_MIN}
              value={values.ownerPassword}
              onChange={event => set('ownerPassword')(event.target.value)}
            />
          </div>
        </Panel>
        <Panel title={TEXT.SETUP}>
          <div className="flex flex-col gap-3">
            <SelectField
              label={TEXT.INDUSTRY}
              placeholder={TEXT.NO_INDUSTRY}
              options={industryOptions()}
              value={industry}
              onChange={event =>
                setIndustry(event.target.value as IndustryKey | '')
              }
            />
            <Note>{TEXT.INDUSTRY_HINT}</Note>
            {industry ? (
              <CheckboxField
                label={TEXT.WITH_SAMPLES}
                checked={withSamples}
                onChange={setWithSamples}
              />
            ) : null}
          </div>
        </Panel>
        <FormFooter
          label={TEXT.CREATE}
          isSaving={page.create.isBusy}
          error={page.create.error}
        />
      </form>
    </div>
  );
}
