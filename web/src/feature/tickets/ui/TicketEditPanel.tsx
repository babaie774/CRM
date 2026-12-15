'use client';

import type { FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import {
  PRIORITY_LABELS,
  TICKET_EDIT_TEXT as TEXT,
} from '../constants/tickets-text';
import type { Ticket, TicketPriority } from '../hooks/types';
import { useTicketEdit } from '../hooks/useTicketEdit';

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, label]) => ({ value, label })
);
const SUBJECT_MAX = 200;

interface TicketEditPanelProps {
  ticket: Ticket;
  onSaved: () => void;
}

/** Edit a ticket's details and hand it to another person (06.03). */
export function TicketEditPanel({ ticket, onSaved }: TicketEditPanelProps) {
  const edit = useTicketEdit(ticket, onSaved);
  const { fields, setField } = edit;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (fields.subject.trim()) edit.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Panel title={TEXT.EDIT}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField
              label={TEXT.SUBJECT}
              value={fields.subject}
              required
              maxLength={SUBJECT_MAX}
              onChange={event => setField('subject', event.target.value)}
            />
          </div>
          <SelectField
            label={TEXT.PRIORITY}
            options={PRIORITY_OPTIONS}
            value={fields.priority}
            onChange={event =>
              setField('priority', event.target.value as TicketPriority)
            }
          />
          <SelectField
            label={TEXT.CATEGORY}
            placeholder={TEXT.NO_CATEGORY}
            options={edit.categories}
            value={fields.categoryId}
            onChange={event => setField('categoryId', event.target.value)}
          />
          <SearchSelect
            label={TEXT.CONTACT}
            options={edit.contact.options}
            selected={edit.contact.selected}
            emptyText={TEXT.CONTACT_EMPTY}
            onSearch={edit.contact.setSearch}
            onSelect={edit.contact.setSelected}
          />
          <SelectField
            label={TEXT.ASSIGN_TO}
            placeholder={TEXT.UNASSIGNED}
            options={edit.users}
            value={fields.assigneeUserId}
            onChange={event => setField('assigneeUserId', event.target.value)}
          />
        </div>
      </Panel>
      <FormFooter
        label={TEXT.SAVE}
        isSaving={edit.isSaving}
        error={edit.error}
      />
    </form>
  );
}
