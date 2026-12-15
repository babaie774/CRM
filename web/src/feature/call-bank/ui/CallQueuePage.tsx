'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  CALL_BANK_PATHS,
  CALL_BANK_TEXT as TEXT,
} from '../constants/call-bank-text';
import { useCallQueue } from '../hooks/useCallQueue';

import { CallCard } from './CallCard';
import { ErrorLine, linkClass, Note } from './call-bank-ui';

/** The operator's screen: one locked number at a time (27.05–27.08). */
export function CallQueuePage() {
  const page = useCallQueue();
  const options = [
    { value: '', label: TEXT.ALL_LISTS },
    ...page.lists.map(list => ({ value: list.id, label: list.name })),
  ];
  const saved = page.lastResult;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.QUEUE_TITLE} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-72">
          <SelectField
            label={TEXT.LIST_PICK}
            options={options}
            value={page.listId ?? ''}
            onChange={event => page.setListId(event.target.value)}
          />
        </div>
        {page.detail ? null : (
          <Button isBusy={page.next.isBusy} onClick={page.next.run}>
            {TEXT.NEXT}
          </Button>
        )}
      </div>
      <Note>{TEXT.QUEUE_HINT}</Note>
      <ErrorLine text={page.next.error} />
      {saved ? (
        <p role="status" className="flex flex-wrap items-center gap-2 text-sm">
          <span>{TEXT.RESULT_SAVED}</span>
          {saved.leadId ? (
            <Link
              href={CALL_BANK_PATHS.leadOf(saved.leadId)}
              className={linkClass}
            >
              {`${TEXT.LEAD_MADE}: ${TEXT.OPEN_LEAD}`}
            </Link>
          ) : null}
          {saved.taskId ? <span>{TEXT.TASK_MADE}</span> : null}
        </p>
      ) : null}
      {page.isEmpty && !page.detail ? (
        <EmptyState text={TEXT.QUEUE_EMPTY} />
      ) : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.detail && page.listId && page.detail.list.id !== page.listId ? (
        <Note>{TEXT.HELD_FROM_OTHER}</Note>
      ) : null}
      {page.detail ? (
        <CallCard
          key={page.detail.record.id}
          detail={page.detail}
          result={page.result}
          release={page.release}
        />
      ) : null}
    </div>
  );
}
