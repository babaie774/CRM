'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { rialsToTomans } from '@/shared/utils/format';

import {
  CLINIC_TEXT as TEXT,
  FIELD_TYPE_LABELS,
  toOptions,
} from '../constants/clinic-text';
import type {
  ClinicServiceItem,
  FormFieldType,
  SaveServiceInput,
} from '../hooks/types';

import { tomanInput, toNumber } from './clinic-ui';

interface FieldDraft {
  key: string;
  label: string;
  type: FormFieldType;
  options: string;
}

interface ServiceFormProps {
  service: ClinicServiceItem | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveServiceInput) => void;
}

const DEFAULT_MINUTES = 30;
let fieldCounter = 0;
const newKey = () => {
  fieldCounter += 1;
  return `f${Date.now().toString(36)}${fieldCounter}`;
};

const toDrafts = (service: ClinicServiceItem | null): FieldDraft[] =>
  (service?.formFields ?? []).map(field => ({
    key: field.key,
    label: field.label,
    type: field.type,
    options: (field.options ?? []).join(COMMON_TEXT.LIST_SEPARATOR),
  }));

const splitOptions = (text: string): string[] =>
  text
    .split(/[,،]/)
    .map(option => option.trim())
    .filter(Boolean);

/** A clinic service with its price, deposit, visit form and consent (23.01, 28.12). */
export function ServiceForm(props: ServiceFormProps) {
  const start = props.service;
  const [name, setName] = useState(start?.name ?? '');
  const [department, setDepartment] = useState(start?.department ?? '');
  const [minutes, setMinutes] = useState(
    String(start?.durationMinutes ?? DEFAULT_MINUTES)
  );
  const [price, setPrice] = useState(
    start ? String(rialsToTomans(start.price)) : ''
  );
  const [deposit, setDeposit] = useState(
    start ? String(rialsToTomans(start.depositAmount)) : '0'
  );
  const [followUp, setFollowUp] = useState(
    start?.followUpDays ? String(start.followUpDays) : ''
  );
  const [consent, setConsent] = useState(start?.consentText ?? '');
  const [isActive, setIsActive] = useState(start?.isActive ?? true);
  const [fields, setFields] = useState<FieldDraft[]>(toDrafts(start));

  const change = (index: number, patch: Partial<FieldDraft>) =>
    setFields(current =>
      current.map((field, at) =>
        at === index ? { ...field, ...patch } : field
      )
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      id: start?.id,
      name: name.trim(),
      department: department.trim() || null,
      durationMinutes: toNumber(minutes, DEFAULT_MINUTES),
      price: tomanInput(price),
      depositAmount: tomanInput(deposit),
      followUpDays: followUp ? toNumber(followUp) : null,
      consentText: consent.trim() || null,
      isActive,
      formFields: fields
        .filter(field => field.label.trim())
        .map(field => ({
          key: field.key,
          label: field.label.trim(),
          type: field.type,
          ...(field.type === 'choice'
            ? { options: splitOptions(field.options) }
            : {}),
        })),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <TextField
          label={TEXT.DEPARTMENT}
          value={department}
          onChange={event => setDepartment(event.target.value)}
        />
        <TextField
          label={TEXT.DURATION}
          type="number"
          min={5}
          required
          value={minutes}
          onChange={event => setMinutes(event.target.value)}
        />
        <TextField
          label={TEXT.PRICE}
          type="number"
          min={0}
          required
          value={price}
          onChange={event => setPrice(event.target.value)}
        />
        <TextField
          label={TEXT.SERVICE_DEPOSIT}
          type="number"
          min={0}
          value={deposit}
          onChange={event => setDeposit(event.target.value)}
        />
        <TextField
          label={TEXT.FOLLOW_UP_DAYS}
          type="number"
          min={1}
          value={followUp}
          onChange={event => setFollowUp(event.target.value)}
        />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold">{TEXT.FORM_FIELDS}</legend>
        {fields.map((field, index) => (
          <div
            key={field.key}
            className="grid items-end gap-2 sm:grid-cols-[1fr_8rem_1fr_auto]"
          >
            <TextField
              label={TEXT.FIELD_LABEL}
              value={field.label}
              onChange={event => change(index, { label: event.target.value })}
            />
            <SelectField
              label={TEXT.FIELD_TYPE}
              options={toOptions(FIELD_TYPE_LABELS)}
              value={field.type}
              onChange={event =>
                change(index, { type: event.target.value as FormFieldType })
              }
            />
            <TextField
              label={TEXT.FIELD_OPTIONS}
              disabled={field.type !== 'choice'}
              value={field.options}
              onChange={event => change(index, { options: event.target.value })}
            />
            <Button
              variant="ghost"
              onClick={() =>
                setFields(current => current.filter((_, at) => at !== index))
              }
            >
              {TEXT.REMOVE}
            </Button>
          </div>
        ))}
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              setFields(current => [
                ...current,
                { key: newKey(), label: '', type: 'text', options: '' },
              ])
            }
          >
            {TEXT.ADD_FIELD}
          </Button>
        </div>
      </fieldset>
      <TextAreaField
        label={TEXT.CONSENT_TEXT}
        rows={3}
        value={consent}
        onChange={event => setConsent(event.target.value)}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={isActive}
        onChange={setIsActive}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
