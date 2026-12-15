'use client';

import { useState, type FormEvent } from 'react';

import { SelectField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import {
  LOCALE_LABELS,
  LOCALE_TEXT,
  labelOf,
} from '../constants/localization-text';
import type { LanguageSettingsState } from '../hooks/useLanguageSettings';
import type { LocaleOptions, MyLocale, MyLocaleInput } from '../hooks/types';

/** Empty value = follow the business. */
const BUSINESS = '';

export function MyLocaleForm({
  options,
  mine,
  save,
}: {
  options: LocaleOptions;
  mine: MyLocale;
  save: LanguageSettingsState['saveMine'];
}) {
  const [locale, setLocale] = useState(mine.userLocale ?? BUSINESS);
  const [timeZone, setTimeZone] = useState(mine.userTimeZone ?? BUSINESS);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const body: MyLocaleInput = {
      locale: locale === BUSINESS ? null : (locale as MyLocaleInput['locale']),
      timeZone: timeZone === BUSINESS ? null : timeZone,
    };
    save.run(body);
  };

  return (
    <Panel title={LOCALE_TEXT.MINE}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <SelectField
          label={LOCALE_TEXT.LANGUAGE}
          value={locale}
          options={[
            {
              value: BUSINESS,
              label: LOCALE_TEXT.BUSINESS_VALUE(
                labelOf(LOCALE_LABELS, mine.organization.locale)
              ),
            },
            ...options.locales.map(value => ({
              value,
              label: labelOf(LOCALE_LABELS, value),
            })),
          ]}
          onChange={event => setLocale(event.target.value)}
        />
        <SelectField
          label={LOCALE_TEXT.TIME_ZONE}
          value={timeZone}
          options={[
            {
              value: BUSINESS,
              label: LOCALE_TEXT.BUSINESS_VALUE(mine.organization.timeZone),
            },
            ...options.timeZones.map(value => ({ value, label: value })),
          ]}
          onChange={event => setTimeZone(event.target.value)}
        />
        <div className="sm:col-span-2">
          <FormFooter
            label={LOCALE_TEXT.SAVE}
            isSaving={save.isBusy}
            error={save.error}
          />
        </div>
      </form>
    </Panel>
  );
}
