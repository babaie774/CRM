'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import type { SelectOption } from '@/shared/components/base/Field';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { DEAL_TEXT as TEXT } from '../constants/deal-list-text';
import type { DealDetail } from '../hooks/types';

const REASON_MAX = 300;

interface DealClosePanelProps {
  deal: DealDetail;
  stages: SelectOption[];
  win: MutationState<string>;
  lose: MutationState<{ id: string; reason: string }>;
  reopen: MutationState<{ id: string; reason: string; stageId?: string }>;
}

function ErrorLine({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-sm text-danger">
      {text}
    </p>
  ) : null;
}

/** Win or lose an open deal, or reopen a closed one with a reason (05.11). */
export function DealClosePanel(props: DealClosePanelProps) {
  const { deal } = props;
  const [reason, setReason] = useState('');
  const [stageId, setStageId] = useState('');
  const [isLosing, setIsLosing] = useState(false);

  if (deal.status !== 'open') {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      if (reason.trim()) {
        props.reopen.run({
          id: deal.id,
          reason: reason.trim(),
          stageId: stageId || undefined,
        });
      }
    };
    return (
      <Panel title={TEXT.REOPEN_PANEL}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <TextField
            label={TEXT.REOPEN_REASON}
            value={reason}
            required
            maxLength={REASON_MAX}
            onChange={event => setReason(event.target.value)}
          />
          <SelectField
            label={TEXT.REOPEN_STAGE}
            placeholder={deal.stageName ?? TEXT.NONE}
            options={props.stages}
            value={stageId}
            onChange={event => setStageId(event.target.value)}
          />
          <ErrorLine text={props.reopen.error} />
          <div className="flex justify-end">
            <Button type="submit" isBusy={props.reopen.isBusy}>
              {TEXT.REOPEN}
            </Button>
          </div>
        </form>
      </Panel>
    );
  }

  const submitLoss = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim()) {
      props.lose.run({ id: deal.id, reason: reason.trim() }, () =>
        setReason('')
      );
    }
  };
  return (
    <Panel title={TEXT.CLOSE_PANEL}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            isBusy={props.win.isBusy}
            onClick={() => props.win.run(deal.id)}
          >
            {TEXT.WIN}
          </Button>
          <Button variant="secondary" onClick={() => setIsLosing(!isLosing)}>
            {TEXT.LOSE}
          </Button>
        </div>
        <ErrorLine text={props.win.error} />
        {isLosing ? (
          <form onSubmit={submitLoss} className="flex flex-col gap-3">
            <TextField
              label={TEXT.LOSE_REASON}
              value={reason}
              required
              maxLength={REASON_MAX}
              onChange={event => setReason(event.target.value)}
            />
            <ErrorLine text={props.lose.error} />
            <div className="flex justify-end">
              <Button type="submit" variant="danger" isBusy={props.lose.isBusy}>
                {TEXT.CONFIRM_LOSE}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </Panel>
  );
}
