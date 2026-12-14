'use client';

import { useState, type FormEvent } from 'react';

import { RecordThreadToggle } from '@/shared/components/record-thread/RecordThreadToggle';
import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { TextAreaField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  PORTAL_EDU_TEXT as TEXT,
  WEEK_DAYS,
} from '../constants/portal-education-text';
import type { PortalPlan } from '../hooks/types';

interface PortalPlanCardProps {
  plan: PortalPlan;
  isSelf: boolean;
  isMarking: boolean;
  onMark: (isAcknowledged: boolean) => void;
  ask: {
    isBusy: boolean;
    error?: string;
    run: (text: string, onDone: () => void) => void;
  };
}

/** One published week: the rows, "seen" and "I accept", and a change request (21.11, 25.24). */
export function PortalPlanCard({ plan, ...props }: PortalPlanCardProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [text, setText] = useState('');
  const [isSent, setIsSent] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.ask.run(text.trim(), () => {
      setText('');
      setIsAsking(false);
      setIsSent(true);
    });
  };

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{plan.title}</h3>
        <span className="text-sm text-muted">
          {TEXT.WEEK_OF(formatDate(plan.weekStart))}
        </span>
      </header>
      <div className="relative overflow-x-auto">
        <DataTable
          caption={plan.title}
          heads={[TEXT.DAY, TEXT.SUBJECT, TEXT.ACTIVITY, TEXT.MINUTES]}
          rows={plan.items.map((item, index) => ({
            key: String(index),
            cells: [
              WEEK_DAYS[item.day] ?? TEXT.NO_VALUE,
              item.subject,
              item.activity,
              formatNumber(item.minutes),
            ],
          }))}
        />
      </div>
      {plan.note ? <p className="text-sm">{plan.note}</p> : null}
      <RecordThreadToggle
        side="portal"
        relatedType="study_plan"
        relatedId={plan.id}
      />
      <div className="flex flex-wrap items-center gap-2">
        {props.isSelf && !plan.seenAt ? (
          <Button
            variant="secondary"
            isBusy={props.isMarking}
            onClick={() => props.onMark(false)}
          >
            {TEXT.SEEN}
          </Button>
        ) : null}
        {props.isSelf && !plan.acknowledgedAt ? (
          <Button isBusy={props.isMarking} onClick={() => props.onMark(true)}>
            {TEXT.ACKNOWLEDGE}
          </Button>
        ) : null}
        {plan.acknowledgedAt ? (
          <span className="text-sm text-good">{TEXT.ACKNOWLEDGED}</span>
        ) : null}
        <Button
          variant="ghost"
          aria-expanded={isAsking}
          onClick={() => setIsAsking(value => !value)}
        >
          {TEXT.ASK_CHANGE}
        </Button>
      </div>
      {isSent ? (
        <p role="status" className="text-sm text-good">
          {TEXT.SENT}
        </p>
      ) : null}
      {isAsking ? (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <TextAreaField
            label={TEXT.CHANGE_TEXT}
            required
            rows={3}
            value={text}
            onChange={event => setText(event.target.value)}
          />
          <FormFooter
            label={TEXT.SEND}
            isSaving={props.ask.isBusy}
            error={props.ask.error}
          />
        </form>
      ) : null}
    </article>
  );
}
