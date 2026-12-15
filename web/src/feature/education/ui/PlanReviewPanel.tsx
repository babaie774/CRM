'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { ErrorLine } from './education-ui';

/** The supervisor approves (and publishes) or sends the plan back with a note. */
export function PlanReviewPanel(props: {
  planId: string;
  review: MutationState<{ id: string; isApproved: boolean; note?: string }>;
}) {
  const [note, setNote] = useState('');
  const send = (isApproved: boolean) =>
    props.review.run({
      id: props.planId,
      isApproved,
      note: note.trim() || undefined,
    });

  return (
    <Panel title={TEXT.REVIEW}>
      <div className="flex flex-col gap-3">
        <TextAreaField
          label={TEXT.REVIEW_NOTE}
          rows={2}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
        <ErrorLine text={props.review.error} />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            isBusy={props.review.isBusy}
            onClick={() => send(false)}
          >
            {TEXT.RETURN}
          </Button>
          <Button isBusy={props.review.isBusy} onClick={() => send(true)}>
            {TEXT.APPROVE}
          </Button>
        </div>
      </div>
    </Panel>
  );
}
