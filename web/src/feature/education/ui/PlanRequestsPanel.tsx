'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { EDU_PATHS, EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { ChangeRequest, ChangeRequestStatus } from '../hooks/types';

import { ErrorLine, linkClass } from './education-ui';

type Answer = { id: string; status: ChangeRequestStatus; answer: string };

function AnswerForm(props: {
  isSaving: boolean;
  error?: string;
  onSubmit: (status: ChangeRequestStatus, answer: string) => void;
}) {
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<ChangeRequestStatus>('done');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const chosen: ChangeRequestStatus =
      submitter?.getAttribute('value') === 'rejected' ? 'rejected' : 'done';
    setStatus(chosen);
    props.onSubmit(chosen, answer.trim());
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextAreaField
        label={TEXT.ANSWER}
        required
        rows={3}
        value={answer}
        onChange={event => setAnswer(event.target.value)}
      />
      <ErrorLine text={props.error} />
      <div className="flex justify-end gap-2">
        <Button
          type="submit"
          value="rejected"
          variant="secondary"
          isBusy={props.isSaving && status === 'rejected'}
        >
          {TEXT.REJECT}
        </Button>
        <Button
          type="submit"
          value="done"
          isBusy={props.isSaving && status === 'done'}
        >
          {TEXT.DONE}
        </Button>
      </div>
    </form>
  );
}

/** Change requests the student or a parent sent from the portal (21.11). */
export function PlanRequestsPanel(props: {
  requests: ChangeRequest[];
  answer: MutationState<Answer>;
}) {
  const [answering, setAnswering] = useState<ChangeRequest | null>(null);

  return (
    <Panel title={TEXT.REQUESTS}>
      {props.requests.length === 0 ? (
        <EmptyState text={TEXT.REQUESTS_EMPTY} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {props.requests.map(request => (
          <li
            key={request.id}
            className="flex flex-wrap items-start justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <Link
                href={EDU_PATHS.planOf(request.planId)}
                className={linkClass}
              >
                {request.contactName ?? TEXT.NO_VALUE}
              </Link>
              <span className="text-xs text-muted">
                {formatDateTime(request.createdAt)}
              </span>
              <span>{request.text}</span>
            </div>
            <Button
              variant="secondary"
              aria-label={`${TEXT.ANSWER} ${request.contactName ?? ''}`}
              onClick={() => setAnswering(request)}
            >
              {TEXT.ANSWER}
            </Button>
          </li>
        ))}
      </ul>
      <Modal
        title={TEXT.ANSWER}
        isOpen={answering !== null}
        onClose={() => setAnswering(null)}
      >
        <AnswerForm
          key={answering?.id}
          isSaving={props.answer.isBusy}
          error={props.answer.error}
          onSubmit={(status, answer) =>
            answering &&
            props.answer.run({ id: answering.id, status, answer }, () =>
              setAnswering(null)
            )
          }
        />
      </Modal>
    </Panel>
  );
}
