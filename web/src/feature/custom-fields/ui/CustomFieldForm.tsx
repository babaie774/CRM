'use client';

import { useState, type FormEvent } from 'react';

import type { CustomField, CustomFieldType, RoleType } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import {
  CUSTOM_FIELDS_TEXT,
  FIELD_KEY_MAX_LENGTH,
  FIELD_LABEL_MAX_LENGTH,
  TYPE_LABELS,
} from '../constants/custom-fields-text';
import { OPTION_TYPES } from '../utils/field-values';

const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const ROLES: { value: RoleType; label: string }[] = [
  { value: 'OWNER', label: CUSTOM_FIELDS_TEXT.ROLE_OWNER },
  { value: 'MANAGER', label: CUSTOM_FIELDS_TEXT.ROLE_MANAGER },
  { value: 'AGENT', label: CUSTOM_FIELDS_TEXT.ROLE_AGENT },
];
const KEY_PATTERN = '[a-z][a-z0-9_]*';
const REFERENCE_TYPES: CustomFieldType[] = ['contact_ref', 'product_ref'];

export interface CustomFieldFormValues {
  key: string;
  type: CustomFieldType;
  label: string;
  options: string[];
  section?: string;
  helpText?: string;
  formula?: string;
  isRequired: boolean;
  requiredStageIds: string[];
  isPortalVisible: boolean;
  visibleRoles: RoleType[];
  condition: { fieldKey: string; equals: string } | null;
}

interface CustomFieldFormProps {
  field?: CustomField;
  canPublish: boolean;
  others: CustomField[];
  /** Pipeline stages, for deal fields only. */
  stages: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSave: (values: CustomFieldFormValues) => void;
}

export function CustomFieldForm({
  field,
  canPublish,
  others,
  stages,
  isSaving,
  error,
  onSave,
}: CustomFieldFormProps) {
  const [stageIds, setStageIds] = useState<string[]>(
    field?.requiredStageIds ?? []
  );
  const [key, setKey] = useState(field?.key ?? '');
  const [type, setType] = useState<CustomFieldType>(field?.type ?? 'text');
  const [label, setLabel] = useState(field?.label ?? '');
  const [options, setOptions] = useState(field?.options.join('\n') ?? '');
  const [section, setSection] = useState(field?.section ?? '');
  const [helpText, setHelpText] = useState(field?.helpText ?? '');
  const [formula, setFormula] = useState(field?.formula ?? '');
  const [isRequired, setIsRequired] = useState(field?.isRequired ?? false);
  const [isPortalVisible, setIsPortalVisible] = useState(
    field?.isPortalVisible ?? false
  );
  const showPortal = canPublish && !REFERENCE_TYPES.includes(type);
  const [roles, setRoles] = useState<RoleType[]>(field?.visibleRoles ?? []);
  const [conditionKey, setConditionKey] = useState(
    field?.condition?.fieldKey ?? ''
  );
  const [conditionValue, setConditionValue] = useState(
    field?.condition?.equals ?? ''
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      key: key.trim(),
      type,
      label: label.trim(),
      options: OPTION_TYPES.includes(type) ? options.split('\n') : [],
      section: section.trim() || undefined,
      helpText: helpText.trim() || undefined,
      formula: type === 'computed' ? formula.trim() : undefined,
      isRequired: type === 'computed' ? false : isRequired,
      requiredStageIds: type === 'computed' ? [] : stageIds,
      isPortalVisible: showPortal && isPortalVisible,
      visibleRoles: roles,
      condition: conditionKey
        ? { fieldKey: conditionKey, equals: conditionValue.trim() }
        : null,
    });
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <TextField
        label={CUSTOM_FIELDS_TEXT.LABEL}
        value={label}
        maxLength={FIELD_LABEL_MAX_LENGTH}
        onChange={event => setLabel(event.target.value)}
        required
      />
      <TextField
        label={CUSTOM_FIELDS_TEXT.KEY}
        hint={CUSTOM_FIELDS_TEXT.KEY_HINT}
        value={key}
        dir="ltr"
        pattern={KEY_PATTERN}
        maxLength={FIELD_KEY_MAX_LENGTH}
        disabled={Boolean(field)}
        onChange={event => setKey(event.target.value)}
        required
      />
      <SelectField
        label={CUSTOM_FIELDS_TEXT.TYPE}
        options={TYPE_OPTIONS}
        value={type}
        disabled={Boolean(field)}
        onChange={event => setType(event.target.value as CustomFieldType)}
      />
      <TextField
        label={CUSTOM_FIELDS_TEXT.SECTION}
        value={section}
        onChange={event => setSection(event.target.value)}
      />
      {OPTION_TYPES.includes(type) ? (
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="field-options" className="text-sm font-bold">
            {CUSTOM_FIELDS_TEXT.OPTIONS}
          </label>
          <textarea
            id="field-options"
            rows={4}
            value={options}
            aria-describedby="field-options-hint"
            onChange={event => setOptions(event.target.value)}
            required
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent"
          />
          <p id="field-options-hint" className="text-xs text-muted">
            {CUSTOM_FIELDS_TEXT.OPTIONS_HINT}
          </p>
        </div>
      ) : null}
      {type === 'computed' ? (
        <div className="sm:col-span-2">
          <TextField
            label={CUSTOM_FIELDS_TEXT.FORMULA}
            hint={CUSTOM_FIELDS_TEXT.FORMULA_HINT}
            value={formula}
            dir="ltr"
            onChange={event => setFormula(event.target.value)}
            required
          />
        </div>
      ) : null}
      <div className="sm:col-span-2">
        <TextField
          label={CUSTOM_FIELDS_TEXT.HELP_TEXT}
          value={helpText}
          onChange={event => setHelpText(event.target.value)}
        />
      </div>
      <SelectField
        label={CUSTOM_FIELDS_TEXT.CONDITION_FIELD}
        placeholder={CUSTOM_FIELDS_TEXT.NO_CONDITION}
        options={others.map(other => ({
          value: other.key,
          label: other.label,
        }))}
        value={conditionKey}
        onChange={event => setConditionKey(event.target.value)}
      />
      <TextField
        label={CUSTOM_FIELDS_TEXT.CONDITION_VALUE}
        value={conditionValue}
        disabled={!conditionKey}
        required={Boolean(conditionKey)}
        onChange={event => setConditionValue(event.target.value)}
      />
      <fieldset className="flex flex-col gap-1 sm:col-span-2">
        <legend className="text-sm font-bold">
          {CUSTOM_FIELDS_TEXT.VISIBLE_ROLES}
        </legend>
        <div className="flex flex-wrap gap-x-4">
          {ROLES.map(role => (
            <label
              key={role.value}
              className="flex min-h-6 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={roles.includes(role.value)}
                onChange={event =>
                  setRoles(current =>
                    event.target.checked
                      ? [...current, role.value]
                      : current.filter(item => item !== role.value)
                  )
                }
                className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
              />
              {role.label}
            </label>
          ))}
        </div>
      </fieldset>
      {type !== 'computed' ? (
        <label className="flex min-h-6 items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isRequired}
            onChange={event => setIsRequired(event.target.checked)}
            className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
          />
          {CUSTOM_FIELDS_TEXT.IS_REQUIRED}
        </label>
      ) : null}
      {type !== 'computed' && stages.length > 0 ? (
        <fieldset className="flex flex-col gap-1 sm:col-span-2">
          <legend className="text-sm font-bold">
            {CUSTOM_FIELDS_TEXT.REQUIRED_STAGES}
          </legend>
          <p className="text-xs text-muted">
            {CUSTOM_FIELDS_TEXT.REQUIRED_STAGES_HINT}
          </p>
          <div className="flex flex-wrap gap-x-4">
            {stages.map(stage => (
              <CheckboxField
                key={stage.value}
                label={stage.label}
                checked={stageIds.includes(stage.value)}
                onChange={isOn =>
                  setStageIds(current =>
                    isOn
                      ? [...current, stage.value]
                      : current.filter(item => item !== stage.value)
                  )
                }
              />
            ))}
          </div>
        </fieldset>
      ) : null}
      {showPortal ? (
        <label className="flex min-h-6 items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isPortalVisible}
            aria-describedby="portal-visible-hint"
            onChange={event => setIsPortalVisible(event.target.checked)}
            className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
          />
          {CUSTOM_FIELDS_TEXT.IS_PORTAL_VISIBLE}
          <span id="portal-visible-hint" className="text-xs text-muted">
            ({CUSTOM_FIELDS_TEXT.PORTAL_HINT})
          </span>
        </label>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" isBusy={isSaving}>
          {CUSTOM_FIELDS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
