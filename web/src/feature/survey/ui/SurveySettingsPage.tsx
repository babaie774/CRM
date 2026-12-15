'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { CheckboxField, TextAreaField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SURVEY_TEXT as TEXT, TRIGGER_LABELS } from '../constants/survey-text';
import {
  useSurveySettings,
  type SurveySettings,
  type SurveySettingsState,
} from '../hooks/useSurvey';

const SWITCHES: [keyof SurveySettings, keyof typeof TRIGGER_LABELS][] = [
  ['afterInvoicePaid', 'invoice_paid'],
  ['afterVisitClosed', 'visit_closed'],
  ['afterTicketClosed', 'ticket_closed'],
  ['afterAppointmentAttended', 'appointment_attended'],
];

function SettingsForm({
  settings,
  save,
}: {
  settings: SurveySettings;
  save: SurveySettingsState['save'];
}) {
  const [values, setValues] = useState(settings);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run(values);
  };
  return (
    <Panel title={TEXT.SETTINGS_TITLE}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-sm text-muted">{TEXT.SETTINGS_HINT}</p>
        <fieldset className="flex flex-wrap gap-x-4 gap-y-1">
          <legend className="mb-1 text-sm font-bold">{TEXT.WHEN}</legend>
          {SWITCHES.map(([key, trigger]) => (
            <CheckboxField
              key={key}
              label={TRIGGER_LABELS[trigger]}
              checked={Boolean(values[key])}
              onChange={isOn => setValues({ ...values, [key]: isOn })}
            />
          ))}
        </fieldset>
        <TextAreaField
          label={TEXT.MESSAGE}
          hint={TEXT.MESSAGE_HINT}
          rows={3}
          required
          value={values.messageText}
          onChange={event =>
            setValues({ ...values, messageText: event.target.value })
          }
        />
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
      </form>
    </Panel>
  );
}

export function SurveySettingsPage() {
  const state = useSurveySettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.SETTINGS_TITLE}
        actions={
          <Link
            href="/reports/satisfaction"
            className="inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TEXT.REPORT_TITLE}
          </Link>
        }
      />
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {state.settings ? (
        <SettingsForm
          key={JSON.stringify(state.settings)}
          settings={state.settings}
          save={state.save}
        />
      ) : null}
    </div>
  );
}
