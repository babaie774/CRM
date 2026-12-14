'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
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

import {
  ITEM_KIND_LABELS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import type {
  CreateDocumentRequestInput,
  DocumentItemKind,
  DocumentRequestInfo,
} from '../hooks/types';

import { toIso } from './services-ui';

const KIND_OPTIONS = Object.entries(ITEM_KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const isKind = (value: string): value is DocumentItemKind =>
  value in ITEM_KIND_LABELS;

type Item = CreateDocumentRequestInput['items'][number];

export function NewDocumentForm({
  create,
  onDone,
  contactId,
}: {
  create: MutationState<CreateDocumentRequestInput, DocumentRequestInfo>;
  onDone: (request: DocumentRequestInfo) => void;
  contactId?: string;
}) {
  const contacts = useContactOptions();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [items, setItems] = useState<Item[]>([
    { label: '', kind: 'file', isRequired: true },
  ]);
  const chosenContact = contactId ?? contacts.selected?.value ?? '';
  const update = (index: number, changes: Partial<Item>) =>
    setItems(current =>
      current.map((item, at) => (at === index ? { ...item, ...changes } : item))
    );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!chosenContact) return;
    create.run(
      {
        title: title.trim(),
        contactId: chosenContact,
        note: note.trim() || undefined,
        dueAt: toIso(dueAt),
        items: items
          .filter(item => item.label.trim())
          .map(item => ({ ...item, label: item.label.trim() })),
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
      <TextAreaField
        label={TEXT.NOTE}
        rows={2}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <TextField
        label={TEXT.DUE}
        type="datetime-local"
        dir="ltr"
        value={dueAt}
        onChange={event => setDueAt(event.target.value)}
      />
      <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-bold">{TEXT.ITEMS}</legend>
        {items.map((item, index) => (
          <div
            key={index}
            className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto_auto]"
          >
            <TextField
              label={`${TEXT.ITEM_LABEL} ${index + 1}`}
              value={item.label}
              required={index === 0}
              onChange={event => update(index, { label: event.target.value })}
            />
            <SelectField
              label={`${TEXT.ITEM_KIND} ${index + 1}`}
              options={KIND_OPTIONS}
              value={item.kind}
              onChange={event => {
                if (isKind(event.target.value)) {
                  update(index, { kind: event.target.value });
                }
              }}
            />
            <CheckboxField
              label={TEXT.ITEM_REQUIRED}
              checked={item.isRequired}
              onChange={isRequired => update(index, { isRequired })}
            />
            {items.length > 1 ? (
              <Button
                variant="ghost"
                aria-label={`${TEXT.REMOVE} ${index + 1}`}
                onClick={() =>
                  setItems(current => current.filter((_, at) => at !== index))
                }
              >
                {TEXT.REMOVE}
              </Button>
            ) : null}
          </div>
        ))}
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              setItems(current => [
                ...current,
                { label: '', kind: 'file', isRequired: true },
              ])
            }
          >
            {TEXT.ADD_ITEM}
          </Button>
        </div>
      </fieldset>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={create.isBusy}
        error={create.error}
      />
    </form>
  );
}
