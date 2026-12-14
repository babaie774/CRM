'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';

import {
  EDU_TEXT as TEXT,
  GOAL_STATUS_LABELS,
  GOAL_STATUS_TONES,
  toOptions,
} from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { CaseGoal, GoalStatus, SaveGoalInput } from '../hooks/types';

type GoalSave = SaveGoalInput & { caseId: string; goalId?: string };

const MONTH_LENGTH = 7;

function GoalForm(props: {
  goal: CaseGoal | null;
  users: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveGoalInput) => void;
}) {
  const { goal } = props;
  const [month, setMonth] = useState(
    goal?.month ?? new Date().toISOString().slice(0, MONTH_LENGTH)
  );
  const [title, setTitle] = useState(goal?.title ?? '');
  const [owner, setOwner] = useState(goal?.ownerUserId ?? '');
  const [actions, setActions] = useState(goal?.actions ?? '');
  const [result, setResult] = useState(goal?.result ?? '');
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? 'open');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      month,
      title: title.trim(),
      ownerUserId: owner,
      actions: actions.trim() || null,
      result: result.trim() || null,
      status,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.MONTH}
        type="month"
        required
        value={month}
        onChange={event => setMonth(event.target.value)}
      />
      <TextField
        label={TEXT.GOAL}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <SelectField
        label={TEXT.OWNER}
        required
        placeholder={TEXT.OWNER}
        options={props.users}
        value={owner}
        onChange={event => setOwner(event.target.value)}
      />
      <TextAreaField
        label={TEXT.GOAL_ACTIONS}
        rows={2}
        value={actions}
        onChange={event => setActions(event.target.value)}
      />
      <TextAreaField
        label={TEXT.GOAL_RESULT}
        rows={2}
        value={result}
        onChange={event => setResult(event.target.value)}
      />
      <SelectField
        label={TEXT.STATUS}
        options={toOptions(GOAL_STATUS_LABELS)}
        value={status}
        onChange={event => setStatus(event.target.value as GoalStatus)}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

/** Monthly goals of the file with an owner, the work and the result (22.11). */
export function CaseGoalsPanel(props: {
  caseId: string;
  isOpen: boolean;
  goals: CaseGoal[];
  users: SelectOption[];
  save: MutationState<GoalSave>;
}) {
  const [editing, setEditing] = useState<CaseGoal | null | 'new'>(null);
  const goal = editing === 'new' ? null : editing;

  return (
    <Panel title={TEXT.GOALS}>
      {props.isOpen ? (
        <div className="mb-3">
          <Button variant="secondary" onClick={() => setEditing('new')}>
            {TEXT.ADD_GOAL}
          </Button>
        </div>
      ) : null}
      {props.goals.length === 0 ? <EmptyState text={TEXT.GOALS_EMPTY} /> : null}
      <ul className="divide-y divide-line text-sm">
        {props.goals.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-start justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-bold">{`${item.month} · ${item.title}`}</span>
              <span className="text-xs text-muted">
                {`${TEXT.OWNER}: ${item.ownerName ?? TEXT.NO_VALUE}`}
              </span>
              {item.actions ? <span>{item.actions}</span> : null}
              {item.result ? (
                <span className="text-muted">{item.result}</span>
              ) : null}
            </div>
            <span className="flex items-center gap-2">
              <Chip
                label={GOAL_STATUS_LABELS[item.status]}
                tone={GOAL_STATUS_TONES[item.status]}
              />
              {props.isOpen ? (
                <Button
                  variant="secondary"
                  aria-label={`${TEXT.EDIT} ${item.title}`}
                  onClick={() => setEditing(item)}
                >
                  {TEXT.EDIT}
                </Button>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      <Modal
        title={goal ? TEXT.EDIT : TEXT.ADD_GOAL}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <GoalForm
          key={goal?.id ?? 'new'}
          goal={goal}
          users={props.users}
          isSaving={props.save.isBusy}
          error={props.save.error}
          onSubmit={input =>
            props.save.run(
              { ...input, caseId: props.caseId, goalId: goal?.id },
              () => setEditing(null)
            )
          }
        />
      </Modal>
    </Panel>
  );
}
