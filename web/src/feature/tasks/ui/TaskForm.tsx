'use client';

import { useState, type FormEvent } from 'react';

import type { TaskPriority } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';

import { PRIORITY_LABELS, TASKS_TEXT } from '../constants/tasks-text';

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, label]) => ({ value, label })
);

interface TaskFormProps {
  isSaving: boolean;
  error?: string;
  onSubmit: (input: {
    title: string;
    dueAt: string;
    priority: TaskPriority;
    description: string;
  }) => void;
}

export function TaskForm({ isSaving, error, onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [description, setDescription] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ title, dueAt, priority, description });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TASKS_TEXT.TASK_TITLE}
        value={title}
        onChange={event => setTitle(event.target.value)}
        required
      />
      <TextField
        label={TASKS_TEXT.DUE}
        type="datetime-local"
        value={dueAt}
        onChange={event => setDueAt(event.target.value)}
        required
        dir="ltr"
      />
      <SelectField
        label={TASKS_TEXT.PRIORITY}
        options={PRIORITY_OPTIONS}
        value={priority}
        onChange={event => setPriority(event.target.value as TaskPriority)}
      />
      <TextField
        label={TASKS_TEXT.DESCRIPTION}
        value={description}
        onChange={event => setDescription(event.target.value)}
      />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={isSaving}>
          {TASKS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
