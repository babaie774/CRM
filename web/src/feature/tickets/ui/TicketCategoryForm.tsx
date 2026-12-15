'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { TICKET_EDIT_TEXT as TEXT } from '../constants/tickets-text';
import type { TicketCategory } from '../hooks/types';

const NAME_MAX = 80;
const MAX_HOURS = 1440;

export interface CategoryInput {
  id?: string;
  name: string;
  responseHours: number;
  resolveHours: number;
  defaultAssigneeUserId: string | null;
  isActive: boolean;
}

interface TicketCategoryFormProps {
  initial: TicketCategory | null;
  users: SelectOption[];
  save: MutationState<CategoryInput, TicketCategory>;
  onSaved: () => void;
}

export function TicketCategoryForm(props: TicketCategoryFormProps) {
  const { initial } = props;
  const [name, setName] = useState(initial?.name ?? '');
  const [responseHours, setResponseHours] = useState(
    String(initial?.responseHours ?? 4)
  );
  const [resolveHours, setResolveHours] = useState(
    String(initial?.resolveHours ?? 48)
  );
  const [assignee, setAssignee] = useState(
    initial?.defaultAssigneeUserId ?? ''
  );
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.save.run(
      {
        id: initial?.id,
        name: name.trim(),
        responseHours: Number(responseHours),
        resolveHours: Number(resolveHours),
        defaultAssigneeUserId: assignee || null,
        isActive,
      },
      props.onSaved
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.CATEGORY_NAME}
        value={name}
        required
        maxLength={NAME_MAX}
        onChange={event => setName(event.target.value)}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.RESPONSE_HOURS}
          type="number"
          min={1}
          max={MAX_HOURS}
          value={responseHours}
          required
          dir="ltr"
          onChange={event => setResponseHours(event.target.value)}
        />
        <TextField
          label={TEXT.RESOLVE_HOURS}
          type="number"
          min={1}
          max={MAX_HOURS}
          value={resolveHours}
          required
          dir="ltr"
          onChange={event => setResolveHours(event.target.value)}
        />
      </div>
      <SelectField
        label={TEXT.DEFAULT_ASSIGNEE}
        placeholder={TEXT.NO_DEFAULT}
        options={props.users}
        value={assignee}
        onChange={event => setAssignee(event.target.value)}
      />
      <CheckboxField
        label={TEXT.ACTIVE}
        checked={isActive}
        onChange={setIsActive}
      />
      <FormFooter
        label={TEXT.CATEGORY_SAVE}
        isSaving={props.save.isBusy}
        error={props.save.error}
      />
    </form>
  );
}
