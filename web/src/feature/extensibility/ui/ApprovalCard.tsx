'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import type { MutationState } from '@/shared/hooks/mutation-state';
import {
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import {
  APPROVAL_STATUS_LABELS,
  APPROVAL_STATUS_TONES,
  EXT_TEXT as TEXT,
  ROLE_LABELS,
} from '../constants/ext-text';
import type { ApprovalRequestItem } from '../hooks/types';

import { ErrorLine } from './ext-ui';

type Decision = { id: string; decision: 'approve' | 'reject'; note?: string };

/** One approval request with its steps and, on my turn, the decision buttons. */
export function ApprovalCard({
  item,
  myId,
  decide,
  cancel,
}: {
  item: ApprovalRequestItem;
  myId: string;
  decide: MutationState<Decision>;
  cancel: MutationState<string>;
}) {
  const [note, setNote] = useState('');
  const isPending = item.status === 'pending';
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">{item.title}</h2>
        <span className="flex flex-wrap gap-1">
          {item.isMyTurn ? <Chip label={TEXT.MY_TURN} tone="warn" /> : null}
          <Chip
            label={APPROVAL_STATUS_LABELS[item.status]}
            tone={APPROVAL_STATUS_TONES[item.status]}
          />
        </span>
      </div>
      <p className="text-sm text-muted">
        {item.amount !== null ? `${formatTomans(item.amount)} · ` : ''}
        {formatDateTime(item.createdAt)}
        {isPending && item.steps.length > 0
          ? ` · ${TEXT.STEP_OF(
              formatNumber(item.currentStep + 1),
              formatNumber(item.steps.length)
            )}`
          : ''}
      </p>
      {item.note ? <p className="text-sm">{item.note}</p> : null}
      <ol className="flex flex-col gap-1 text-sm">
        {item.steps.map((step, index) => {
          const decision = item.decisions.find(entry => entry.step === index);
          return (
            <li key={index} className="flex flex-wrap gap-2">
              <span className="font-bold">
                {formatNumber(index + 1)}. {step.label}
              </span>
              <span className="text-muted">
                {step.role ? (ROLE_LABELS[step.role] ?? step.role) : ''}
              </span>
              {decision ? (
                <Chip
                  label={
                    decision.decision === 'approve' ? TEXT.APPROVE : TEXT.REJECT
                  }
                  tone={decision.decision === 'approve' ? 'good' : 'bad'}
                />
              ) : null}
              {decision?.note ? (
                <span className="text-muted">{decision.note}</span>
              ) : null}
            </li>
          );
        })}
      </ol>
      {isPending && item.isMyTurn ? (
        <div className="flex flex-col gap-2">
          <TextField
            label={TEXT.DECISION_NOTE}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              isBusy={decide.isBusy}
              onClick={() =>
                decide.run({
                  id: item.id,
                  decision: 'approve',
                  note: note || undefined,
                })
              }
            >
              {TEXT.APPROVE}
            </Button>
            <Button
              variant="danger"
              isBusy={decide.isBusy}
              onClick={() =>
                decide.run({
                  id: item.id,
                  decision: 'reject',
                  note: note || undefined,
                })
              }
            >
              {TEXT.REJECT}
            </Button>
          </div>
          <ErrorLine text={decide.error} />
        </div>
      ) : null}
      {isPending && item.requestedBy === myId ? (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            isBusy={cancel.isBusy}
            onClick={() => cancel.run(item.id)}
          >
            {TEXT.CANCEL_REQUEST}
          </Button>
        </div>
      ) : null}
    </article>
  );
}
