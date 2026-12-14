'use client';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';

import { EXT_TEXT as TEXT, FIELD_TYPE_LABELS } from '../constants/ext-text';
import type { ObjectField, ObjectState } from '../hooks/types';

import { joinList, splitList } from '../utils/record-values';

import { RowBox } from './ext-ui';

const FIELD_TYPE_OPTIONS = Object.entries(FIELD_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

export const NEW_FIELD: ObjectField = {
  key: '',
  label: '',
  type: 'text',
  options: [],
  isRequired: false,
  isPortalVisible: false,
};
export const NEW_STATE: ObjectState = { key: '', label: '', next: [] };

/** One field of a record type: label, key, type, options and flags. */
export function FieldRow({
  field,
  onChange,
  onRemove,
}: {
  field: ObjectField;
  onChange: (next: ObjectField) => void;
  onRemove: () => void;
}) {
  const set = (values: Partial<ObjectField>) =>
    onChange({ ...field, ...values });
  return (
    <RowBox removeLabel={TEXT.REMOVE} onRemove={onRemove}>
      <div className="grid gap-2 sm:grid-cols-3">
        <TextField
          label={TEXT.FIELD_LABEL}
          required
          value={field.label}
          onChange={event => set({ label: event.target.value })}
        />
        <TextField
          label={TEXT.KEY}
          required
          dir="ltr"
          value={field.key}
          onChange={event => set({ key: event.target.value })}
        />
        <SelectField
          label={TEXT.FIELD_TYPE}
          options={FIELD_TYPE_OPTIONS}
          value={field.type}
          onChange={event =>
            set({ type: event.target.value as ObjectField['type'] })
          }
        />
      </div>
      {field.type === 'select' ? (
        <TextField
          label={TEXT.OPTIONS}
          defaultValue={joinList(field.options)}
          onBlur={event => set({ options: splitList(event.target.value) })}
        />
      ) : null}
      <div className="flex flex-wrap gap-4">
        <CheckboxField
          label={TEXT.REQUIRED}
          checked={field.isRequired}
          onChange={isRequired => set({ isRequired })}
        />
        <CheckboxField
          label={TEXT.PORTAL_VISIBLE}
          checked={field.isPortalVisible}
          onChange={isPortalVisible => set({ isPortalVisible })}
        />
      </div>
    </RowBox>
  );
}

/** One state of a record type and the states it may move to. */
export function StateRow({
  state,
  onChange,
  onRemove,
}: {
  state: ObjectState;
  onChange: (next: ObjectState) => void;
  onRemove?: () => void;
}) {
  const set = (values: Partial<ObjectState>) =>
    onChange({ ...state, ...values });
  return (
    <RowBox removeLabel={TEXT.REMOVE} onRemove={onRemove}>
      <div className="grid gap-2 sm:grid-cols-3">
        <TextField
          label={TEXT.FIELD_LABEL}
          required
          value={state.label}
          onChange={event => set({ label: event.target.value })}
        />
        <TextField
          label={TEXT.KEY}
          required
          dir="ltr"
          value={state.key}
          onChange={event => set({ key: event.target.value })}
        />
        <TextField
          label={TEXT.STATE_NEXT}
          dir="ltr"
          defaultValue={state.next.join(', ')}
          onBlur={event => set({ next: splitList(event.target.value) })}
        />
      </div>
    </RowBox>
  );
}
