'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { AI_TEXT as TEXT, PURPOSE_LABELS } from '../constants/ai-text';
import type { AiInsight, DraftPurpose } from '../hooks/types';
import type { useAiTools } from '../hooks/useAiTools';

import { InsightCard } from './InsightCard';

type Tools = ReturnType<typeof useAiTools>;

const PURPOSES = Object.keys(PURPOSE_LABELS) as DraftPurpose[];

interface DraftFormProps {
  subject: { kind: 'lead' | 'deal'; id: string };
  draft: Tools['draft'];
}

/** Purpose and a note in, an editable draft with its evidence out (14.07). */
export function DraftForm({ subject, draft }: DraftFormProps) {
  const [purpose, setPurpose] = useState<DraftPurpose>('follow_up');
  const [note, setNote] = useState('');
  const [made, setMade] = useState<AiInsight | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    draft.run(
      {
        [subject.kind === 'lead' ? 'leadId' : 'dealId']: subject.id,
        purpose,
        note: note.trim() || undefined,
      },
      setMade
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <SelectField
          label={TEXT.PURPOSE}
          options={PURPOSES.map(value => ({
            value,
            label: PURPOSE_LABELS[value],
          }))}
          value={purpose}
          onChange={event => setPurpose(event.target.value as DraftPurpose)}
        />
        <TextField
          label={TEXT.NOTE}
          value={note}
          maxLength={500}
          onChange={event => setNote(event.target.value)}
        />
        <FormFooter
          label={TEXT.MAKE_DRAFT}
          isSaving={draft.isBusy}
          error={draft.error}
        />
      </form>
      {made ? <InsightCard insight={made} onChange={setMade} /> : null}
    </div>
  );
}
