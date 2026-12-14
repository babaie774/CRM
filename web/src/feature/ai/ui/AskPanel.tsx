'use client';

import { useState, type FormEvent } from 'react';

import { TextAreaField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { AI_TEXT as TEXT } from '../constants/ai-text';
import type { AiInsight } from '../hooks/types';
import type { useAiTools } from '../hooks/useAiTools';

import { Hint } from './ai-ui';
import { InsightCard } from './InsightCard';

type Tools = ReturnType<typeof useAiTools>;

const toIso = (day: string) => (day ? new Date(day).toISOString() : undefined);

/** A manager asks about the figures in plain words (14.08). */
export function AskPanel({ ask }: { ask: Tools['ask'] }) {
  const [question, setQuestion] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [answer, setAnswer] = useState<AiInsight | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask.run(
      { question: question.trim(), from: toIso(from), to: toIso(to) },
      setAnswer
    );
  };

  return (
    <Panel title={TEXT.ASK}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Hint>{TEXT.ASK_HINT}</Hint>
        <TextAreaField
          label={TEXT.QUESTION}
          value={question}
          required
          minLength={3}
          maxLength={500}
          onChange={event => setQuestion(event.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.FROM}
            type="date"
            value={from}
            onChange={event => setFrom(event.target.value)}
          />
          <TextField
            label={TEXT.TO}
            type="date"
            value={to}
            onChange={event => setTo(event.target.value)}
          />
        </div>
        <FormFooter
          label={TEXT.SEND_QUESTION}
          isSaving={ask.isBusy}
          error={ask.error}
        />
      </form>
      {answer ? (
        <div className="mt-3">
          <InsightCard insight={answer} onChange={setAnswer} />
        </div>
      ) : null}
    </Panel>
  );
}
