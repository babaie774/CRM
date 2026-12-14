'use client';

import { useState, type FormEvent } from 'react';

import { SelectField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import {
  CALENDAR_LABELS,
  CURRENCY_LABELS,
  LOCALE_LABELS,
  LOCALE_TEXT,
  labelOf,
} from '../constants/localization-text';
import type { LanguageSettingsState } from '../hooks/useLanguageSettings';
import type { LocaleOptions, OrganizationLocale } from '../hooks/types';

const toOptions = (values: string[], labels?: Record<string, string>) =>
  values.map(value => ({
    value,
    label: labels ? labelOf(labels, value) : value,
  }));

export function OrganizationLocaleForm({
  options,
  current,
  save,
}: {
  options: LocaleOptions;
  current: OrganizationLocale;
  save: LanguageSettingsState['saveOrganization'];
}) {
  const [draft, setDraft] = useState<OrganizationLocale>(current);
  const set = (key: keyof OrganizationLocale) => (value: string) =>
    setDraft(previous => ({ ...previous, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run(draft);
  };

  return (
    <Panel title={LOCALE_TEXT.ORGANIZATION}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <SelectField
          label={LOCALE_TEXT.LANGUAGE}
          value={draft.locale}
          options={toOptions(options.locales, LOCALE_LABELS)}
          onChange={event => set('locale')(event.target.value)}
        />
        <SelectField
          label={LOCALE_TEXT.TIME_ZONE}
          value={draft.timeZone}
          options={toOptions(options.timeZones)}
          onChange={event => set('timeZone')(event.target.value)}
        />
        <SelectField
          label={LOCALE_TEXT.CALENDAR}
          value={draft.calendar}
          options={toOptions(options.calendars, CALENDAR_LABELS)}
          onChange={event => set('calendar')(event.target.value)}
        />
        <SelectField
          label={LOCALE_TEXT.CURRENCY}
          value={draft.currency}
          options={toOptions(options.currencies, CURRENCY_LABELS)}
          onChange={event => set('currency')(event.target.value)}
        />
        <p className="text-xs text-muted sm:col-span-2">
          {LOCALE_TEXT.CURRENCY_NOTE}
        </p>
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
