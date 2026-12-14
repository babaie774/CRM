'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { LOCALE_TEXT } from '../constants/localization-text';
import { useLanguageSettings } from '../hooks/useLanguageSettings';

import { MyLocaleForm } from './MyLocaleForm';
import { OrganizationLocaleForm } from './OrganizationLocaleForm';

/** Language, time zone, calendar and currency (23.10, 23.11). */
export function LanguagePage() {
  const state = useLanguageSettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={LOCALE_TEXT.TITLE} />
      <p className="text-sm text-muted">{LOCALE_TEXT.HINT}</p>
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={LOCALE_TEXT.LOAD_ERROR} /> : null}
      {state.options && state.mine ? (
        <MyLocaleForm
          key={`${state.mine.userLocale}|${state.mine.userTimeZone}`}
          options={state.options}
          mine={state.mine}
          save={state.saveMine}
        />
      ) : null}
      {state.isManager && state.options && state.organization ? (
        <OrganizationLocaleForm
          key={JSON.stringify(state.organization)}
          options={state.options}
          current={state.organization}
          save={state.saveOrganization}
        />
      ) : null}
      {!state.isManager ? (
        <p className="text-xs text-muted">{LOCALE_TEXT.ONLY_MANAGERS}</p>
      ) : null}
    </div>
  );
}
