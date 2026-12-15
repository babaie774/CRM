'use client';

import { useState } from 'react';

import {
  useSaveTaskMutation,
  useUpdateTaskMutation,
  type SaveTaskInput,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { toIso, toLocalInput } from './task-time';
import type { Task, TaskPriority, TaskRecurrence } from './types';

/** One form for a new task and for editing or reassigning one (07.01–07.08). */
export function useTaskForm(
  initial: Task | null,
  onSaved: (id: string) => void
) {
  const create = useSaveTaskMutation();
  const update = useUpdateTaskMutation();
  const assignees = useUserOptions();
  const contact = useContactOptions(
    initial?.contactId
      ? { value: initial.contactId, label: initial.contactName ?? '—' }
      : null
  );
  const [fields, setFields] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    dueAt: toLocalInput(initial?.dueAt ?? null),
    remindAt: toLocalInput(initial?.remindAt ?? null),
    priority: (initial?.priority ?? 'normal') as TaskPriority,
    recurrence: (initial?.recurrence ?? 'none') as TaskRecurrence,
    assigneeUserId: initial?.assigneeUserId ?? '',
  });
  const setField = <K extends keyof typeof fields>(
    name: K,
    value: (typeof fields)[K]
  ) => setFields(current => ({ ...current, [name]: value }));

  const body = (): SaveTaskInput => ({
    title: fields.title.trim(),
    description: fields.description.trim() || undefined,
    dueAt: toIso(fields.dueAt) ?? '',
    remindAt: toIso(fields.remindAt),
    priority: fields.priority,
    recurrence: fields.recurrence,
    assigneeUserId: fields.assigneeUserId || undefined,
    contactId: contact.selected?.value ?? null,
    relatedType: initial?.relatedType ?? undefined,
    relatedId: initial?.relatedId ?? undefined,
  });

  const options = { onSuccess: (task: { id: string }) => onSaved(task.id) };
  const submit = () =>
    initial
      ? update.mutate({ ...body(), id: initial.id }, options)
      : create.mutate(body(), options);
  const mutation = initial ? update : create;

  return {
    isNew: !initial,
    fields,
    setField,
    assignees,
    contact,
    canSubmit: Boolean(fields.title.trim() && fields.dueAt),
    isSaving: mutation.isPending,
    error: mutation.error?.message,
    submit,
  };
}
