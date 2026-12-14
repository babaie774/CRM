'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

import { SERVICES_TEXT as TEXT } from '../constants/services-text';
import type {
  CreateServiceJobInput,
  ServiceChecklist,
  ServiceJob,
} from '../hooks/types';

import { toIso } from './services-ui';

/** A job from a checklist, or with steps written one per line. */
export function NewJobForm({
  checklists,
  create,
  onDone,
  contactId,
}: {
  checklists: ServiceChecklist[];
  create: MutationState<CreateServiceJobInput, ServiceJob>;
  onDone: (job: ServiceJob) => void;
  contactId?: string;
}) {
  const contacts = useContactOptions();
  const [title, setTitle] = useState('');
  const [checklistId, setChecklistId] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(true);
  const chosenContact = contactId ?? contacts.selected?.value ?? '';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!chosenContact) return;
    const steps = stepsText
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(label => ({ label }));
    create.run(
      {
        title: title.trim(),
        contactId: chosenContact,
        checklistId: checklistId || undefined,
        steps: checklistId ? undefined : steps,
        dueAt: toIso(dueAt),
        needsConfirmation,
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.TITLE_FIELD}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      {contactId ? null : (
        <SearchSelect
          label={TEXT.CONTACT}
          options={contacts.options}
          selected={contacts.selected}
          emptyText={TEXT.NO_CONTACTS}
          onSearch={contacts.setSearch}
          onSelect={contacts.setSelected}
        />
      )}
      <SelectField
        label={TEXT.CHECKLIST}
        placeholder={TEXT.NO_CHECKLIST}
        options={checklists.map(item => ({ value: item.id, label: item.name }))}
        value={checklistId}
        onChange={event => setChecklistId(event.target.value)}
      />
      {checklistId ? null : (
        <TextAreaField
          label={TEXT.STEPS_TEXT}
          rows={4}
          required
          value={stepsText}
          onChange={event => setStepsText(event.target.value)}
        />
      )}
      <TextField
        label={TEXT.DUE}
        type="datetime-local"
        dir="ltr"
        value={dueAt}
        onChange={event => setDueAt(event.target.value)}
      />
      <CheckboxField
        label={TEXT.NEEDS_CONFIRMATION}
        checked={needsConfirmation}
        onChange={setNeedsConfirmation}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={create.isBusy}
        error={create.error}
      />
    </form>
  );
}
