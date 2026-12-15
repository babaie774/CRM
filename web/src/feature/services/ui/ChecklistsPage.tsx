'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { SERVICES_TEXT as TEXT } from '../constants/services-text';
import { useChecklistsPage } from '../hooks/useChecklists';
import type { ServiceChecklist } from '../hooks/types';

import { Hint } from './services-ui';

type PageState = ReturnType<typeof useChecklistsPage>;

/** The fixed steps of each kind of service (25.16). */
export function ChecklistsPage() {
  const page = useChecklistsPage();
  const [editing, setEditing] = useState<ServiceChecklist | 'new' | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CHECKLISTS_TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>
              {TEXT.NEW_CHECKLIST}
            </Button>
          ) : null
        }
      />
      <Hint>{TEXT.CHECKLISTS_HINT}</Hint>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.checklists.length === 0 ? (
        <EmptyState text={TEXT.NO_CHECKLISTS} />
      ) : null}
      {editing ? (
        <ChecklistEditor
          key={editing === 'new' ? 'new' : editing.id}
          checklist={editing === 'new' ? null : editing}
          page={page}
          onDone={() => setEditing(null)}
        />
      ) : null}
      {page.checklists.map(item => (
        <section
          key={item.id}
          aria-label={item.name}
          className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
        >
          <div className="flex items-center gap-2">
            <h2 className="font-bold">{item.name}</h2>
            {item.isActive ? null : (
              <span className="text-sm text-muted">{TEXT.INACTIVE}</span>
            )}
            {page.canEdit ? (
              <Button
                variant="secondary"
                className="ms-auto"
                onClick={() => setEditing(item)}
              >
                {TEXT.EDIT}
              </Button>
            ) : null}
          </div>
          <ol className="list-inside list-decimal text-sm">
            {item.steps.map((step, index) => (
              <li key={index}>
                {step.label}
                {step.hint ? (
                  <span className="text-muted"> · {step.hint}</span>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function ChecklistEditor({
  checklist,
  page,
  onDone,
}: {
  checklist: ServiceChecklist | null;
  page: PageState;
  onDone: () => void;
}) {
  const [name, setName] = useState(checklist?.name ?? '');
  const [isActive, setActive] = useState(checklist?.isActive ?? true);
  const [steps, setSteps] = useState(
    checklist?.steps.map(step => ({
      label: step.label,
      hint: step.hint ?? '',
    })) ?? [{ label: '', hint: '' }]
  );
  const update = (index: number, changes: { label?: string; hint?: string }) =>
    setSteps(current =>
      current.map((step, at) => (at === index ? { ...step, ...changes } : step))
    );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    page.save.run(
      {
        id: checklist?.id,
        body: {
          name: name.trim(),
          isActive,
          steps: steps
            .filter(step => step.label.trim())
            .map(step => ({
              label: step.label.trim(),
              hint: step.hint.trim() || undefined,
            })),
        },
      },
      onDone
    );
  };

  return (
    <form
      onSubmit={submit}
      aria-label={checklist ? TEXT.EDIT : TEXT.NEW_CHECKLIST}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <TextField
        label={TEXT.NAME}
        required
        value={name}
        onChange={event => setName(event.target.value)}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={isActive}
        onChange={setActive}
      />
      {steps.map((step, index) => (
        <div
          key={index}
          className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <TextField
            label={`${TEXT.STEP_LABEL} ${index + 1}`}
            required={index === 0}
            value={step.label}
            onChange={event => update(index, { label: event.target.value })}
          />
          <TextField
            label={`${TEXT.STEP_HINT} ${index + 1}`}
            value={step.hint}
            onChange={event => update(index, { hint: event.target.value })}
          />
          {steps.length > 1 ? (
            <Button
              variant="ghost"
              aria-label={`${TEXT.REMOVE} ${index + 1}`}
              onClick={() =>
                setSteps(current => current.filter((_, at) => at !== index))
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
            setSteps(current => [...current, { label: '', hint: '' }])
          }
        >
          {TEXT.ADD_STEP}
        </Button>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <FormFooter
          label={TEXT.SAVE}
          isSaving={page.save.isBusy}
          error={page.save.error}
        />
        <Button variant="ghost" onClick={onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}
