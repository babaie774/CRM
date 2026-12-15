'use client';

import type { FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import {
  PRIORITY_LABELS,
  RECURRENCE_LABELS,
  TASK_TEXT as TEXT,
  TASKS_TEXT,
} from '../constants/tasks-text';
import type { Task, TaskPriority, TaskRecurrence } from '../hooks/types';
import { useTaskForm } from '../hooks/useTaskForm';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const TITLE_MAX = 200;
const TEXT_MAX = 2000;

interface TaskEditorProps {
  initial: Task | null;
  onSaved: (id: string) => void;
}

/** The full task form: due time, reminder, priority, repeat, assignee. */
export function TaskEditor({ initial, onSaved }: TaskEditorProps) {
  const form = useTaskForm(initial, onSaved);
  const { fields, setField } = form;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (form.canSubmit) form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Panel title={TEXT.DETAILS}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField
              label={TASKS_TEXT.TASK_TITLE}
              value={fields.title}
              required
              maxLength={TITLE_MAX}
              onChange={event => setField('title', event.target.value)}
            />
          </div>
          <TextField
            label={TASKS_TEXT.DUE}
            type="datetime-local"
            value={fields.dueAt}
            required
            dir="ltr"
            onChange={event => setField('dueAt', event.target.value)}
          />
          <TextField
            label={TEXT.REMIND}
            hint={TEXT.REMIND_HINT}
            type="datetime-local"
            value={fields.remindAt}
            max={fields.dueAt || undefined}
            dir="ltr"
            onChange={event => setField('remindAt', event.target.value)}
          />
          <SelectField
            label={TASKS_TEXT.PRIORITY}
            options={toOptions(PRIORITY_LABELS)}
            value={fields.priority}
            onChange={event =>
              setField('priority', event.target.value as TaskPriority)
            }
          />
          <SelectField
            label={TEXT.RECURRENCE}
            options={toOptions(RECURRENCE_LABELS)}
            value={fields.recurrence}
            onChange={event =>
              setField('recurrence', event.target.value as TaskRecurrence)
            }
          />
          <SelectField
            label={TASKS_TEXT.ASSIGNEE}
            placeholder={TEXT.ASSIGNEE_SELF}
            options={form.assignees}
            value={fields.assigneeUserId}
            onChange={event => setField('assigneeUserId', event.target.value)}
          />
          <SearchSelect
            label={TASKS_TEXT.CONTACT}
            options={form.contact.options}
            selected={form.contact.selected}
            emptyText={TEXT.CONTACT_EMPTY}
            onSearch={form.contact.setSearch}
            onSelect={form.contact.setSelected}
          />
          <div className="sm:col-span-2">
            <TextAreaField
              label={TASKS_TEXT.DESCRIPTION}
              value={fields.description}
              rows={3}
              maxLength={TEXT_MAX}
              onChange={event => setField('description', event.target.value)}
            />
          </div>
        </div>
      </Panel>
      <FormFooter
        label={form.isNew ? TEXT.CREATE : TASKS_TEXT.SAVE}
        isSaving={form.isSaving}
        error={form.error}
      />
    </form>
  );
}
