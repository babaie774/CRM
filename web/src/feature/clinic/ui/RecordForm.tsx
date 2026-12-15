'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { ClinicRecord, FormField, FormValues } from '../hooks/types';

interface RecordFormProps {
  record: ClinicRecord | null;
  fields: FormField[];
  isConfidentialDefault: boolean;
  isReadOnly: boolean;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: {
    findings: string | null;
    actions: string | null;
    followUp: string | null;
    formData: FormValues;
    isConfidential: boolean;
  }) => void;
}

const orNull = (value: string) => value.trim() || null;

function FieldInput({
  field,
  value,
  isReadOnly,
  onChange,
}: {
  field: FormField;
  value: FormValues[string] | undefined;
  isReadOnly: boolean;
  onChange: (value: FormValues[string] | undefined) => void;
}) {
  if (field.type === 'check') {
    return (
      <CheckboxField
        label={field.label}
        checked={value === true}
        onChange={checked => (isReadOnly ? null : onChange(checked))}
      />
    );
  }
  if (field.type === 'choice') {
    return (
      <SelectField
        label={field.label}
        placeholder={TEXT.NO_VALUE}
        disabled={isReadOnly}
        options={(field.options ?? []).map(option => ({
          value: option,
          label: option,
        }))}
        value={typeof value === 'string' ? value : ''}
        onChange={event => onChange(event.target.value || undefined)}
      />
    );
  }
  return (
    <TextField
      label={field.label}
      type={field.type === 'number' ? 'number' : 'text'}
      readOnly={isReadOnly}
      value={value === undefined ? '' : String(value)}
      onChange={event => {
        const text = event.target.value;
        if (!text) return onChange(undefined);
        onChange(field.type === 'number' ? Number(text) : text);
      }}
    />
  );
}

/** The visit result with the service's own form (28.06, 28.12). */
export function RecordForm(props: RecordFormProps) {
  const [findings, setFindings] = useState(props.record?.findings ?? '');
  const [actions, setActions] = useState(props.record?.actions ?? '');
  const [followUp, setFollowUp] = useState(props.record?.followUp ?? '');
  const [values, setValues] = useState<FormValues>(
    props.record?.formData ?? {}
  );
  const [isConfidential, setIsConfidential] = useState(
    props.record?.isConfidential ?? props.isConfidentialDefault
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      findings: orNull(findings),
      actions: orNull(actions),
      followUp: orNull(followUp),
      formData: values,
      isConfidential,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {props.fields.length > 0 ? (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-bold">{TEXT.FORM_FIELDS}</legend>
          {props.fields.map(field => (
            <FieldInput
              key={field.key}
              field={field}
              value={values[field.key]}
              isReadOnly={props.isReadOnly}
              onChange={value =>
                setValues(current => {
                  const next = { ...current };
                  if (value === undefined) delete next[field.key];
                  else next[field.key] = value;
                  return next;
                })
              }
            />
          ))}
        </fieldset>
      ) : null}
      <TextAreaField
        label={TEXT.FINDINGS}
        rows={3}
        readOnly={props.isReadOnly}
        value={findings}
        onChange={event => setFindings(event.target.value)}
      />
      <TextAreaField
        label={TEXT.ACTIONS_DONE}
        rows={2}
        readOnly={props.isReadOnly}
        value={actions}
        onChange={event => setActions(event.target.value)}
      />
      <TextAreaField
        label={TEXT.FOLLOW_UP}
        rows={2}
        readOnly={props.isReadOnly}
        value={followUp}
        onChange={event => setFollowUp(event.target.value)}
      />
      {props.isReadOnly ? null : (
        <>
          <CheckboxField
            label={TEXT.CONFIDENTIAL}
            checked={isConfidential}
            onChange={setIsConfidential}
          />
          <FormFooter
            label={TEXT.SAVE_RECORD}
            isSaving={props.isSaving}
            error={props.error}
          />
        </>
      )}
    </form>
  );
}
