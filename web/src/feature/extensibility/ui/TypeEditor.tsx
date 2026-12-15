'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { EXT_PATHS, EXT_TEXT as TEXT } from '../constants/ext-text';
import type { ObjectTypeInfo, SaveObjectTypeInput } from '../hooks/types';

import { Hint } from './ext-ui';
import { RoleChecks } from './RoleChecks';
import { FieldRow, NEW_FIELD, NEW_STATE, StateRow } from './TypeEditorRows';

const emptyDraft = (): SaveObjectTypeInput => ({
  key: '',
  name: '',
  fields: [],
  states: [{ key: 'open', label: '', next: [] }],
  initialState: 'open',
  viewRoles: ['OWNER', 'MANAGER', 'AGENT'],
  editRoles: ['OWNER', 'MANAGER'],
  isArchived: false,
});

const draftOf = (type: ObjectTypeInfo): SaveObjectTypeInput => ({
  key: type.key,
  name: type.name,
  fields: type.fields,
  states: type.states,
  initialState: type.initialState,
  viewRoles: type.viewRoles,
  editRoles: type.editRoles,
  isArchived: type.isArchived,
});

const replaceAt = <T,>(items: T[], index: number, item: T): T[] =>
  items.map((current, at) => (at === index ? item : current));

/** Fields, states and roles of one record type. */
export function TypeEditor({
  type,
  save,
}: {
  type?: ObjectTypeInfo;
  save: MutationState<
    { isNew: boolean; body: SaveObjectTypeInput },
    ObjectTypeInfo
  >;
}) {
  const router = useRouter();
  const isNew = !type;
  const [draft, setDraft] = useState<SaveObjectTypeInput>(() =>
    type ? draftOf(type) : emptyDraft()
  );
  const [isSaved, setSaved] = useState(false);
  const patch = (next: Partial<SaveObjectTypeInput>) => {
    setSaved(false);
    setDraft(current => ({ ...current, ...next }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.run({ isNew, body: draft }, saved => {
      setSaved(true);
      if (isNew) router.replace(EXT_PATHS.type(saved.key));
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.DETAILS}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.NAME}
            required
            value={draft.name}
            onChange={event => patch({ name: event.target.value })}
          />
          <TextField
            label={TEXT.KEY}
            hint={TEXT.KEY_HINT}
            required
            dir="ltr"
            disabled={!isNew}
            value={draft.key}
            onChange={event => patch({ key: event.target.value })}
          />
          <RoleChecks
            label={TEXT.VIEW_ROLES}
            value={draft.viewRoles}
            onChange={viewRoles => patch({ viewRoles })}
          />
          <RoleChecks
            label={TEXT.EDIT_ROLES}
            value={draft.editRoles}
            onChange={editRoles => patch({ editRoles })}
          />
          {!isNew ? (
            <CheckboxField
              label={TEXT.ARCHIVE}
              checked={draft.isArchived}
              onChange={isArchived => patch({ isArchived })}
            />
          ) : null}
        </div>
      </Panel>
      <Panel title={TEXT.FIELDS}>
        <div className="flex flex-col gap-3">
          {draft.fields.map((field, index) => (
            <FieldRow
              key={index}
              field={field}
              onChange={next =>
                patch({ fields: replaceAt(draft.fields, index, next) })
              }
              onRemove={() =>
                patch({ fields: draft.fields.filter((_, at) => at !== index) })
              }
            />
          ))}
          <div>
            <Button
              variant="secondary"
              onClick={() => patch({ fields: [...draft.fields, NEW_FIELD] })}
            >
              {TEXT.ADD_FIELD}
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title={TEXT.STATES}>
        <div className="flex flex-col gap-3">
          {draft.states.map((state, index) => (
            <StateRow
              key={index}
              state={state}
              onChange={next =>
                patch({ states: replaceAt(draft.states, index, next) })
              }
              onRemove={
                draft.states.length > 1
                  ? () =>
                      patch({
                        states: draft.states.filter((_, at) => at !== index),
                      })
                  : undefined
              }
            />
          ))}
          <div className="flex flex-wrap items-end gap-3">
            <Button
              variant="secondary"
              onClick={() => patch({ states: [...draft.states, NEW_STATE] })}
            >
              {TEXT.ADD_STATE}
            </Button>
            <SelectField
              label={TEXT.INITIAL_STATE}
              value={draft.initialState}
              onChange={event => patch({ initialState: event.target.value })}
              options={draft.states
                .filter(state => state.key)
                .map(state => ({
                  value: state.key,
                  label: state.label || state.key,
                }))}
            />
          </div>
        </div>
      </Panel>
      {type ? <Hint>{TEXT.VERSION(type.version)}</Hint> : null}
      {isSaved ? (
        <p role="status" className="text-sm text-good">
          {TEXT.SAVED}
        </p>
      ) : null}
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
