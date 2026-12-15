'use client';

import type { AutomationRun } from '../hooks/types';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  AUTOMATION_TEXT,
  SKIP_LABELS,
  handlerLabel,
} from '../constants/automation-text';

const JSON_INDENT = 2;

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-bold">{label}</p>
      <pre
        dir="ltr"
        className="max-h-48 overflow-auto rounded-md border border-line bg-page p-2 text-xs"
      >
        {JSON.stringify(value, null, JSON_INDENT)}
      </pre>
    </div>
  );
}

export function AutomationRunDetails({ run }: { run: AutomationRun }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">{AUTOMATION_TEXT.HANDLER}</dt>
        <dd>{handlerLabel(run.handler)}</dd>
        <dt className="text-muted">{AUTOMATION_TEXT.TRIGGER}</dt>
        <dd dir="ltr" className="text-end">
          {run.trigger}
        </dd>
        <dt className="text-muted">{AUTOMATION_TEXT.ATTEMPTS}</dt>
        <dd>
          {AUTOMATION_TEXT.ATTEMPTS_OF(
            formatNumber(run.attempts),
            formatNumber(run.maxAttempts)
          )}
        </dd>
        <dt className="text-muted">{AUTOMATION_TEXT.DEPTH}</dt>
        <dd>{formatNumber(run.depth)}</dd>
        <dt className="text-muted">{AUTOMATION_TEXT.NEXT_TRY}</dt>
        <dd>
          {run.status === 'queued'
            ? formatDateTime(run.runAfter)
            : AUTOMATION_TEXT.NONE}
        </dd>
        {run.skipReason ? (
          <>
            <dt className="text-muted">{AUTOMATION_TEXT.STATUS}</dt>
            <dd>{SKIP_LABELS[run.skipReason]}</dd>
          </>
        ) : null}
      </dl>
      {run.error ? (
        <p role="note" dir="ltr" className="text-xs break-words text-danger">
          {AUTOMATION_TEXT.ERROR}: {run.error}
        </p>
      ) : null}
      <JsonBlock label={AUTOMATION_TEXT.PAYLOAD} value={run.payload} />
      {run.result ? (
        <JsonBlock label={AUTOMATION_TEXT.RESULT} value={run.result} />
      ) : null}
    </div>
  );
}
