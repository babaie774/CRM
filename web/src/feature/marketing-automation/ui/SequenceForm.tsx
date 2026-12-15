'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { SEQUENCE_TEXT as TEXT } from '../constants/automation-text';
import type { ActionOptions } from '../hooks/useOptionLists';
import type { SaveSequenceInput, Sequence } from '../hooks/types';

import { ActionListEditor, type EditableAction } from './ActionListEditor';

interface SequenceFormProps {
  initial: Sequence | null;
  options: ActionOptions;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveSequenceInput) => void;
}

const FIRST_STEP: EditableAction = { type: 'send_sms', delayHours: 0 };

export function SequenceForm(props: SequenceFormProps) {
  const [name, setName] = useState(props.initial?.name ?? '');
  const [stopOnReply, setStopOnReply] = useState(
    props.initial?.stopOnReply ?? true
  );
  const [isActive, setIsActive] = useState(props.initial?.isActive ?? true);
  const [steps, setSteps] = useState<EditableAction[]>(
    props.initial?.steps ?? [FIRST_STEP]
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      name: name.trim(),
      stopOnReply,
      isActive,
      steps: steps.map(step => ({ ...step, delayHours: step.delayHours ?? 0 })),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={TEXT.NAME}
        value={name}
        required
        onChange={event => setName(event.target.value)}
      />
      <ActionListEditor
        legend={TEXT.STEPS}
        actions={steps}
        options={props.options}
        hasDelay
        onChange={setSteps}
      />
      <CheckboxField
        label={TEXT.STOP_ON_REPLY}
        checked={stopOnReply}
        onChange={setStopOnReply}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={isActive}
        onChange={setIsActive}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
