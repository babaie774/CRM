'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { CheckboxField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { EmptyState } from '@/shared/components/base/StateViews';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { GuardianAccess, GuardianLink } from '../hooks/types';

import { ErrorLine } from './education-ui';

const ACCESS_LABELS: [keyof GuardianAccess, string][] = [
  ['canSeePlans', TEXT.CAN_PLANS],
  ['canSeeReports', TEXT.CAN_REPORTS],
  ['canSeeProgress', TEXT.CAN_PROGRESS],
  ['canSeeServices', TEXT.CAN_SERVICES],
];

const FULL_ACCESS: GuardianAccess = {
  canSeePlans: true,
  canSeeReports: true,
  canSeeProgress: true,
  canSeeServices: true,
};

const accessOf = (link: GuardianLink): GuardianAccess => ({
  canSeePlans: link.canSeePlans,
  canSeeReports: link.canSeeReports,
  canSeeProgress: link.canSeeProgress,
  canSeeServices: link.canSeeServices,
});

function AddGuardianForm(props: {
  isSaving: boolean;
  error?: string;
  onSubmit: (parentContactId: string, access: GuardianAccess) => void;
}) {
  const contacts = useContactOptions();
  const [access, setAccess] = useState<GuardianAccess>(FULL_ACCESS);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (contacts.selected) props.onSubmit(contacts.selected.value, access);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SearchSelect
        label={TEXT.PARENT}
        options={contacts.options}
        selected={contacts.selected}
        emptyText={TEXT.NO_CONTACT}
        onSearch={contacts.setSearch}
        onSelect={contacts.setSelected}
      />
      {ACCESS_LABELS.map(([key, label]) => (
        <CheckboxField
          key={key}
          label={label}
          checked={access[key]}
          onChange={isChecked =>
            setAccess(current => ({ ...current, [key]: isChecked }))
          }
        />
      ))}
      <FormFooter
        label={TEXT.ADD_GUARDIAN}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

/** Parents linked to the student and what each may see in the portal (21.12). */
export function StudentGuardiansPanel(props: {
  contactId: string;
  guardians: GuardianLink[];
  add: MutationState<
    GuardianAccess & { contactId: string; parentContactId: string }
  >;
  access: MutationState<GuardianAccess & { contactId: string; linkId: string }>;
  remove: MutationState<{ contactId: string; linkId: string }>;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [removing, setRemoving] = useState<GuardianLink | null>(null);

  return (
    <Panel title={TEXT.GUARDIANS}>
      <div className="mb-3">
        <Button variant="secondary" onClick={() => setIsAdding(true)}>
          {TEXT.ADD_GUARDIAN}
        </Button>
      </div>
      <ErrorLine text={props.access.error} />
      {props.guardians.length === 0 ? (
        <EmptyState text={TEXT.GUARDIANS_EMPTY} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {props.guardians.map(link => (
          <li key={link.id} className="flex flex-col gap-2 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold">
                {link.parentName ?? TEXT.NO_VALUE}
              </span>
              <Button
                variant="ghost"
                aria-label={`${TEXT.DELETE} ${link.parentName ?? ''}`}
                onClick={() => setRemoving(link)}
              >
                {TEXT.DELETE}
              </Button>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {ACCESS_LABELS.map(([key, label]) => (
                <CheckboxField
                  key={key}
                  label={label}
                  checked={link[key]}
                  onChange={isChecked =>
                    props.access.run({
                      ...accessOf(link),
                      [key]: isChecked,
                      contactId: props.contactId,
                      linkId: link.id,
                    })
                  }
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Modal
        title={TEXT.ADD_GUARDIAN}
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      >
        <AddGuardianForm
          isSaving={props.add.isBusy}
          error={props.add.error}
          onSubmit={(parentContactId, access) =>
            props.add.run(
              { ...access, parentContactId, contactId: props.contactId },
              () => setIsAdding(false)
            )
          }
        />
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.REMOVE_GUARDIAN}
        confirmLabel={TEXT.DELETE}
        isOpen={removing !== null}
        isBusy={props.remove.isBusy}
        error={props.remove.error}
        onConfirm={() =>
          removing &&
          props.remove.run(
            { contactId: props.contactId, linkId: removing.id },
            () => setRemoving(null)
          )
        }
        onClose={() => setRemoving(null)}
      />
    </Panel>
  );
}
