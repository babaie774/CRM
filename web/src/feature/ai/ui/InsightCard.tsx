'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextAreaField, TextField } from '@/shared/components/base/Field';
import { formatDateTime } from '@/shared/utils/format';

import {
  AI_PATHS,
  AI_TEXT as TEXT,
  KIND_LABELS,
  REVIEW_LABELS,
  REVIEW_TONES,
} from '../constants/ai-text';
import type { AiInsight } from '../hooks/types';
import { useInsightReview } from '../hooks/useInsightReview';

import { ErrorLine, EvidenceList, Hint, linkClass, textOf } from './ai-ui';
import { InsightBody } from './InsightBody';
import { effectiveOutput, mainFieldOf, nextStepOf } from './insight-edit';

type OnChange = (insight: AiInsight) => void;

function EditForm({
  insight,
  onDone,
  onChange,
}: {
  insight: AiInsight;
  onDone: () => void;
  onChange?: OnChange;
}) {
  const { review } = useInsightReview();
  const output = effectiveOutput(insight);
  const field = mainFieldOf(insight);
  const step = nextStepOf(output);
  const [value, setValue] = useState(textOf(output[field]));
  const [stepText, setStepText] = useState(step?.text ?? '');
  const [stepDays, setStepDays] = useState(String(step?.inDays ?? 1));
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const edited = {
      ...output,
      [field]: value,
      ...(insight.kind === 'call_summary'
        ? {
            nextStep: stepText.trim()
              ? { text: stepText.trim(), inDays: Number(stepDays) || 0 }
              : null,
          }
        : {}),
    };
    review.run(
      {
        id: insight.id,
        status: 'edited',
        editedOutput: edited,
        note: note.trim() || undefined,
      },
      updated => {
        onChange?.(updated);
        onDone();
      }
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextAreaField
        label={TEXT.TEXT_LABEL}
        rows={insight.kind === 'transcript' ? 8 : 4}
        value={value}
        onChange={event => setValue(event.target.value)}
      />
      {insight.kind === 'call_summary' ? (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <TextField
            label={TEXT.NEXT_STEP}
            value={stepText}
            onChange={event => setStepText(event.target.value)}
          />
          <TextField
            label={TEXT.NEXT_STEP_DAYS}
            type="number"
            min={0}
            max={90}
            value={stepDays}
            onChange={event => setStepDays(event.target.value)}
          />
        </div>
      ) : null}
      <TextField
        label={TEXT.REVIEW_NOTE}
        value={note}
        maxLength={500}
        onChange={event => setNote(event.target.value)}
      />
      <ErrorLine text={review.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" isBusy={review.isBusy}>
          {TEXT.SAVE_EDIT}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}

function ReviewActions({
  insight,
  onChange,
}: {
  insight: AiInsight;
  onChange?: OnChange;
}) {
  const { review, task } = useInsightReview();
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const output = effectiveOutput(insight);
  const isReviewed =
    insight.status === 'accepted' || insight.status === 'edited';
  const canTask =
    insight.kind === 'call_summary' &&
    isReviewed &&
    !insight.taskId &&
    Boolean(nextStepOf(output));

  if (isEditing) {
    return (
      <EditForm
        insight={insight}
        onChange={onChange}
        onDone={() => setIsEditing(false)}
      />
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {insight.status === 'draft' ? (
          <>
            <Button
              isBusy={review.isBusy}
              onClick={() =>
                review.run({ id: insight.id, status: 'accepted' }, onChange)
              }
            >
              {TEXT.ACCEPT}
            </Button>
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              {TEXT.EDIT}
            </Button>
            <Button
              variant="ghost"
              isBusy={review.isBusy}
              onClick={() =>
                review.run({ id: insight.id, status: 'rejected' }, onChange)
              }
            >
              {TEXT.REJECT}
            </Button>
          </>
        ) : null}
        {canTask ? (
          <Button
            isBusy={task.isBusy}
            onClick={() =>
              task.run(insight.id, made =>
                onChange?.({ ...insight, taskId: made.taskId })
              )
            }
          >
            {TEXT.MAKE_TASK}
          </Button>
        ) : null}
        {insight.taskId ? (
          <Link href={AI_PATHS.tasks} className={linkClass}>
            {`${TEXT.TASK_MADE}: ${TEXT.OPEN_TASKS}`}
          </Link>
        ) : null}
        {insight.kind === 'message_draft' && insight.status !== 'rejected' ? (
          <Button
            variant="secondary"
            onClick={() =>
              void navigator.clipboard
                .writeText(textOf(output.text))
                .then(() => setCopied(true))
            }
          >
            {copied ? TEXT.COPIED : TEXT.COPY}
          </Button>
        ) : null}
      </div>
      <ErrorLine text={review.error ?? task.error} />
    </div>
  );
}

/** One AI output with its evidence and the review a person gives it (14.09). */
export function InsightCard({
  insight,
  onChange,
}: {
  insight: AiInsight;
  onChange?: OnChange;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-bold">{KIND_LABELS[insight.kind]}</h2>
        <Chip
          label={REVIEW_LABELS[insight.status]}
          tone={REVIEW_TONES[insight.status]}
        />
        <span className="text-xs text-muted">
          {[
            formatDateTime(insight.createdAt),
            `${TEXT.BY}: ${insight.createdByName ?? TEXT.NO_VALUE}`,
            `${TEXT.MODEL}: ${insight.model}`,
          ].join(TEXT.SEPARATOR)}
        </span>
      </header>
      <InsightBody insight={insight} />
      {insight.kind === 'transcript' ? null : (
        <section className="flex flex-col gap-1 border-t border-line pt-2">
          <h3 className="text-xs font-bold text-muted">{TEXT.EVIDENCE}</h3>
          {insight.evidence.length ? (
            <EvidenceList items={insight.evidence} />
          ) : (
            <Hint>{TEXT.NO_EVIDENCE}</Hint>
          )}
        </section>
      )}
      {insight.reviewedByName ? (
        <Hint>
          {[
            `${TEXT.REVIEWED_BY}: ${insight.reviewedByName}`,
            insight.reviewNote ?? '',
          ]
            .filter(Boolean)
            .join(TEXT.SEPARATOR)}
        </Hint>
      ) : null}
      <ReviewActions insight={insight} onChange={onChange} />
    </article>
  );
}
