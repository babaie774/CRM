'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  CALLS_TEXT as TEXT,
  DIRECTION_LABELS,
  formatSeconds,
  OUTCOME_LABELS,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/calls-text';
import { useCalls } from '../hooks/useCalls';
import type { Call } from '../hooks/types';

import { CallFilters, CallRowActions } from './CallParts';
import { CallResultForm } from './CallResultForm';
import { CallStatsPanel } from './CallStatsPanel';
import { DialPanel } from './DialPanel';
import { TransferForm } from './TransferForm';

type Dialog = { kind: 'result' | 'transfer'; call: Call } | null;

const linkClass =
  'text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export function CallsPage() {
  const page = useCalls();
  const [dialog, setDialog] = useState<Dialog>(null);
  const close = () => setDialog(null);
  const items = page.result?.items ?? [];

  const who = (call: Call) =>
    call.contactId ? (
      <Link
        key="who"
        href={`/contacts/${call.contactId}`}
        className={linkClass}
      >
        {call.contactName}
      </Link>
    ) : (
      <span key="who" dir="ltr">
        {call.customerNumber}
      </span>
    );

  const actionError =
    page.makeLead.error ?? page.openRecording.error ?? undefined;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <DialPanel />
      <div className="flex min-w-0 flex-col gap-4">
        <CallFilters page={page} />
        {actionError ? (
          <p role="alert" className="text-sm text-danger">
            {actionError}
          </p>
        ) : null}
        <section className="rounded-lg border border-line bg-surface">
          {page.isLoading ? <LoadingRows /> : null}
          {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
          {page.result && items.length === 0 ? (
            <EmptyState text={TEXT.EMPTY} />
          ) : null}
          {items.length > 0 ? (
            <DataTable
              caption={TEXT.TITLE}
              heads={[
                TEXT.WHEN,
                TEXT.CONTACT,
                TEXT.STATUS,
                TEXT.OPERATOR,
                TEXT.OUTCOME,
                TEXT.ACTIONS,
              ]}
              rows={items.map(call => ({
                key: call.id,
                cells: [
                  `${DIRECTION_LABELS[call.direction]} · ${formatDateTime(call.startedAt)}`,
                  who(call),
                  <span
                    key="status"
                    className="flex flex-col items-start gap-1"
                  >
                    <Chip
                      label={STATUS_LABELS[call.status]}
                      tone={STATUS_TONES[call.status]}
                    />
                    {call.talkSeconds ? (
                      <span className="text-xs whitespace-nowrap text-muted">
                        {`${TEXT.TALK} ${formatSeconds(call.talkSeconds)}`}
                      </span>
                    ) : null}
                  </span>,
                  call.userName ?? TEXT.UNASSIGNED,
                  call.outcome ? OUTCOME_LABELS[call.outcome] : TEXT.NO_VALUE,
                  <CallRowActions
                    key="actions"
                    call={call}
                    page={page}
                    onResult={() => setDialog({ kind: 'result', call })}
                    onTransfer={() => setDialog({ kind: 'transfer', call })}
                  />,
                ],
              }))}
            />
          ) : null}
        </section>
        {page.result ? (
          <Pagination
            page={page.filter.page}
            limit={page.result.limit}
            total={page.result.total}
            onChange={page.setPage}
          />
        ) : null}
      </div>
      {page.isManager ? <CallStatsPanel /> : null}
      <Modal
        title={TEXT.RESULT}
        isOpen={dialog?.kind === 'result'}
        onClose={close}
      >
        {dialog?.kind === 'result' ? (
          <CallResultForm
            call={dialog.call}
            users={page.users}
            isSaving={page.saveResult.isSaving}
            error={page.saveResult.error}
            onSubmit={input =>
              page.saveResult.run(dialog.call.id, input, close)
            }
          />
        ) : null}
      </Modal>
      <Modal
        title={TEXT.TRANSFER}
        isOpen={dialog?.kind === 'transfer'}
        onClose={close}
      >
        {dialog?.kind === 'transfer' ? (
          <TransferForm
            users={page.users}
            currentUserId={dialog.call.userId}
            isSaving={page.transfer.isSaving}
            error={page.transfer.error}
            onSubmit={input =>
              page.transfer.run({ ...input, id: dialog.call.id }, close)
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
