'use client';

import { useState, type FormEvent } from 'react';

import type { FormFieldMode, LeadFormFields, UserOption } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  FIELD_MODE_LABELS,
  LEAD_FORMS_TEXT,
  OPTIONAL_FIELD_LABELS,
} from '../constants/lead-forms-text';
import type { LeadFormValues } from '../utils/lead-form-editor.utils';

import { BookingSettings } from './BookingSettings';

interface LeadFormEditorProps {
  initial: LeadFormValues;
  campaignOptions: SelectOption[];
  users: UserOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (values: LeadFormValues) => void;
}

const MODE_OPTIONS = Object.entries(FIELD_MODE_LABELS).map(
  ([value, label]) => ({ value, label })
);

const FIELD_KEYS = Object.keys(OPTIONAL_FIELD_LABELS) as Array<
  keyof LeadFormFields
>;

export function LeadFormEditor(props: LeadFormEditorProps) {
  const [values, setValues] = useState<LeadFormValues>(props.initial);
  const set = (changes: Partial<LeadFormValues>) =>
    setValues(current => ({ ...current, ...changes }));
  const setField = (key: keyof LeadFormFields, mode: FormFieldMode) =>
    setValues(current => ({
      ...current,
      fields: { ...current.fields, [key]: mode },
    }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(values);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={LEAD_FORMS_TEXT.NAME}
          value={values.name}
          onChange={event => set({ name: event.target.value })}
          required
        />
        <TextField
          label={LEAD_FORMS_TEXT.FORM_TITLE}
          value={values.title}
          onChange={event => set({ title: event.target.value })}
          required
        />
        <TextField
          label={LEAD_FORMS_TEXT.SOURCE}
          value={values.source}
          hint={LEAD_FORMS_TEXT.SOURCE_HINT}
          onChange={event => set({ source: event.target.value })}
        />
        <SelectField
          label={LEAD_FORMS_TEXT.CAMPAIGN}
          options={props.campaignOptions}
          placeholder={LEAD_FORMS_TEXT.NO_CAMPAIGN}
          value={values.campaignId}
          onChange={event => set({ campaignId: event.target.value })}
        />
      </div>
      <TextAreaField
        label={LEAD_FORMS_TEXT.DESCRIPTION}
        value={values.description}
        onChange={event => set({ description: event.target.value })}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-bold">{LEAD_FORMS_TEXT.FIELDS}</legend>
        <p className="text-xs text-muted">{LEAD_FORMS_TEXT.FIELDS_HINT}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {FIELD_KEYS.map(key => (
            <SelectField
              key={key}
              label={OPTIONAL_FIELD_LABELS[key]}
              options={MODE_OPTIONS}
              value={values.fields[key]}
              onChange={event =>
                setField(key, event.target.value as FormFieldMode)
              }
            />
          ))}
        </div>
      </fieldset>
      <TextField
        label={LEAD_FORMS_TEXT.SUCCESS}
        value={values.successMessage}
        onChange={event => set({ successMessage: event.target.value })}
      />
      <CheckboxField
        label={LEAD_FORMS_TEXT.MULTI_STEP}
        checked={values.isMultiStep}
        onChange={isMultiStep => set({ isMultiStep })}
      />
      <CheckboxField
        label={LEAD_FORMS_TEXT.BOOKING}
        checked={values.hasBooking}
        onChange={hasBooking => set({ hasBooking })}
      />
      {values.hasBooking ? (
        <BookingSettings
          booking={values.booking}
          users={props.users}
          onChange={booking => set({ booking })}
        />
      ) : null}
      <CheckboxField
        label={LEAD_FORMS_TEXT.IS_ACTIVE}
        checked={values.isActive}
        onChange={isActive => set({ isActive })}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {LEAD_FORMS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
