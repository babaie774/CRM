'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';

type ChecklistSave = {
  id: string;
  items: { label: string; isDone: boolean }[];
  note?: string;
};

/** The assistant ticks the tenant's checklist; each save goes to the history (22.10). */
export function CaseChecklistPanel(props: {
  caseId: string;
  items: string[];
  save: MutationState<ChecklistSave>;
}) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setIsSaved(false);
    props.save.run(
      {
        id: props.caseId,
        items: props.items.map(label => ({
          label,
          isDone: Boolean(done[label]),
        })),
        note: note.trim() || undefined,
      },
      () => {
        setDone({});
        setNote('');
        setIsSaved(true);
      }
    );
  };

  return (
    <Panel title={TEXT.CHECKLIST}>
      {props.items.length === 0 ? (
        <EmptyState text={TEXT.CHECKLIST_EMPTY} />
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          {props.items.map(label => (
            <CheckboxField
              key={label}
              label={label}
              checked={Boolean(done[label])}
              onChange={isChecked =>
                setDone(current => ({ ...current, [label]: isChecked }))
              }
            />
          ))}
          <TextField
            label={TEXT.NOTE}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          {isSaved ? (
            <p role="status" className="text-sm text-good">
              {TEXT.SAVED}
            </p>
          ) : null}
          <FormFooter
            label={TEXT.CHECKLIST_SAVE}
            isSaving={props.save.isBusy}
            error={props.save.error}
          />
        </form>
      )}
    </Panel>
  );
}
