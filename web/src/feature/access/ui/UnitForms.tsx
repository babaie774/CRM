'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';

import { BRANCHES_TEXT, KIND_LABELS, labelOf } from '../constants/access-text';
import type { OrgUnit, OrgUnitKind } from '../hooks/types';
import type { BranchesState } from '../hooks/useBranches';
import { selfAndBelow } from '../utils/unit-tree';

const KINDS: OrgUnitKind[] = ['branch', 'unit'];

export function UnitForm({ state }: { state: BranchesState }) {
  const blocked = state.editingId
    ? selfAndBelow(state.units, state.editingId)
    : [];
  const parents = state.units.filter(unit => !blocked.includes(unit.id));
  const editing = state.units.find(unit => unit.id === state.editingId);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.save.run();
  };

  return (
    <Panel
      title={editing ? BRANCHES_TEXT.EDIT(editing.name) : BRANCHES_TEXT.NEW}
    >
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label={BRANCHES_TEXT.NAME}
            required
            maxLength={100}
            value={state.form.name}
            onChange={event => state.setForm({ name: event.target.value })}
          />
          <SelectField
            label={BRANCHES_TEXT.KIND}
            options={KINDS.map(kind => ({
              value: kind,
              label: labelOf(KIND_LABELS, kind),
            }))}
            value={state.form.kind}
            onChange={event =>
              state.setForm({ kind: event.target.value as OrgUnitKind })
            }
          />
          <SelectField
            label={BRANCHES_TEXT.PARENT}
            options={[
              { value: '', label: BRANCHES_TEXT.NO_PARENT },
              ...parents.map(unit => ({ value: unit.id, label: unit.name })),
            ]}
            value={state.form.parentId ?? ''}
            onChange={event =>
              state.setForm({ parentId: event.target.value || null })
            }
          />
        </div>
        {state.editingId ? (
          <div className="flex justify-start">
            <Button variant="secondary" onClick={state.cancel}>
              {BRANCHES_TEXT.CANCEL}
            </Button>
          </div>
        ) : null}
        <FormFooter
          label={state.editingId ? BRANCHES_TEXT.SAVE : BRANCHES_TEXT.ADD}
          isSaving={state.save.isBusy}
          error={state.save.error}
        />
      </form>
    </Panel>
  );
}

export function MembersModal({
  unit,
  state,
  onClose,
}: {
  unit: OrgUnit;
  state: BranchesState;
  onClose: () => void;
}) {
  const [chosen, setChosen] = useState<string[]>(unit.memberIds);
  const toggle = (id: string) =>
    setChosen(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.setMembers.run({ id: unit.id, userIds: chosen }, onClose);
  };

  return (
    <Modal title={BRANCHES_TEXT.MEMBERS(unit.name)} isOpen onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <fieldset className="flex flex-col gap-1">
          <legend className="sr-only">
            {BRANCHES_TEXT.MEMBERS(unit.name)}
          </legend>
          {state.users.map(user => (
            <label
              key={user.value}
              className="flex min-h-9 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                className="size-5 accent-accent"
                checked={chosen.includes(user.value)}
                onChange={() => toggle(user.value)}
              />
              {user.label}
            </label>
          ))}
        </fieldset>
        <FormFooter
          label={BRANCHES_TEXT.SAVE_MEMBERS}
          isSaving={state.setMembers.isBusy}
          error={state.setMembers.error}
        />
      </form>
    </Modal>
  );
}
