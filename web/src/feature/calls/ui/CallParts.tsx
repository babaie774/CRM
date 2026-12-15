'use client';

import Link from 'next/link';

import type { Call } from '../hooks/types';
import type { CallsState } from '../hooks/useCalls';
import { Button } from '@/shared/components/base/Button';
import { CheckboxField, SelectField } from '@/shared/components/base/Field';

import {
  CALLS_TEXT as TEXT,
  DIRECTION_LABELS,
  OUTCOME_LABELS,
  STATUS_LABELS,
} from '../constants/calls-text';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Direction, status, outcome and "needs a result" filters of the calls list. */
export function CallFilters({ page }: { page: CallsState }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <SelectField
        label={TEXT.DIRECTION}
        placeholder={TEXT.ALL}
        options={toOptions(DIRECTION_LABELS)}
        value={page.filter.direction ?? ''}
        onChange={event =>
          page.set({ direction: event.target.value || undefined })
        }
      />
      <SelectField
        label={TEXT.STATUS}
        placeholder={TEXT.ALL}
        options={toOptions(STATUS_LABELS)}
        value={page.filter.status ?? ''}
        onChange={event =>
          page.set({ status: event.target.value || undefined })
        }
      />
      <SelectField
        label={TEXT.OUTCOME}
        placeholder={TEXT.ALL}
        options={toOptions(OUTCOME_LABELS)}
        value={page.filter.outcome ?? ''}
        onChange={event =>
          page.set({ outcome: event.target.value || undefined })
        }
      />
      <CheckboxField
        label={TEXT.NEEDS_RESULT}
        checked={Boolean(page.filter.needsResult)}
        onChange={isChecked => page.set({ open: isChecked ? '1' : undefined })}
      />
    </div>
  );
}

/** The buttons on one call row: result, transfer, lead, AI tools, recording. */
export function CallRowActions({
  call,
  page,
  onResult,
  onTransfer,
}: {
  call: Call;
  page: CallsState;
  onResult: () => void;
  onTransfer: () => void;
}) {
  return (
    <span className="flex gap-2">
      <Button
        variant={call.outcome ? 'secondary' : 'primary'}
        aria-label={`${call.outcome ? TEXT.EDIT_RESULT : TEXT.RESULT} ${call.customerNumber}`}
        onClick={onResult}
      >
        {call.outcome ? TEXT.EDIT_RESULT : TEXT.RESULT}
      </Button>
      <Button
        variant="secondary"
        aria-label={`${TEXT.TRANSFER} ${call.customerNumber}`}
        onClick={onTransfer}
      >
        {TEXT.TRANSFER}
      </Button>
      {call.leadId ? null : (
        <Button
          variant="secondary"
          isBusy={page.makeLead.isBusy}
          aria-label={`${TEXT.MAKE_LEAD} ${call.customerNumber}`}
          onClick={() => page.makeLead.run(call.id)}
        >
          {TEXT.MAKE_LEAD}
        </Button>
      )}
      {page.hasAiTools ? (
        <Link
          href={`/ai/calls/${call.id}`}
          aria-label={`${TEXT.AI_TOOLS} ${call.customerNumber}`}
          className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-sm font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent"
        >
          {TEXT.AI_TOOLS}
        </Link>
      ) : null}
      {call.hasRecording ? (
        <Button
          variant="secondary"
          aria-label={`${TEXT.RECORDING} ${call.customerNumber}`}
          onClick={() => page.openRecording.run(call.id)}
        >
          {TEXT.RECORDING}
        </Button>
      ) : null}
    </span>
  );
}
