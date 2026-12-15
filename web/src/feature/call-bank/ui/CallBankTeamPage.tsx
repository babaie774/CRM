'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  CALL_BANK_PATHS,
  CALL_BANK_TEXT as TEXT,
} from '../constants/call-bank-text';
import type { HandoverResult } from '../hooks/types';
import { useCallBankTeam } from '../hooks/useCallBankTeam';

import { Facts, linkClass, Note, tableShellClass } from './call-bank-ui';

const TEAM_QUEUE = 'team';

/** Handover of a leaving operator's work, and the do-not-call list (27.10, 27.11). */
export function CallBankTeamPage() {
  const page = useCallBankTeam();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [done, setDone] = useState<HandoverResult | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!from || !to) return;
    page.handover.run(
      { fromUserId: from, toUserId: to === TEAM_QUEUE ? null : to },
      setDone
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TEAM_TITLE}
        actions={
          <Link href={CALL_BANK_PATHS.lists} className={linkClass}>
            {TEXT.LISTS_TITLE}
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={TEXT.HANDOVER}>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Note>{TEXT.HANDOVER_HINT}</Note>
            <SelectField
              label={TEXT.FROM_USER}
              placeholder={TEXT.PICK_USER}
              options={page.users}
              value={from}
              required
              onChange={event => setFrom(event.target.value)}
            />
            <SelectField
              label={TEXT.TO_USER}
              placeholder={TEXT.PICK_USER}
              options={[
                { value: TEAM_QUEUE, label: TEXT.TEAM_QUEUE },
                ...page.users.filter(user => user.value !== from),
              ]}
              value={to}
              required
              onChange={event => setTo(event.target.value)}
            />
            <FormFooter
              label={TEXT.DO_HANDOVER}
              isSaving={page.handover.isBusy}
              error={page.handover.error}
            />
          </form>
          {done ? (
            <div role="status" className="mt-3 flex flex-col gap-2">
              <p className="text-sm font-bold">{TEXT.HANDOVER_DONE}</p>
              <Facts
                items={[
                  [TEXT.LEADS, formatNumber(done.leads)],
                  [TEXT.TASKS, formatNumber(done.tasks)],
                  [TEXT.LOCKS, formatNumber(done.locks)],
                ]}
              />
            </div>
          ) : null}
        </Panel>
        <Panel title={TEXT.DNC}>
          <div className={tableShellClass}>
            {page.isLoading ? <LoadingRows /> : null}
            {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
            {!page.isLoading && page.dnc.length === 0 ? (
              <EmptyState text={TEXT.DNC_EMPTY} />
            ) : null}
            {page.dnc.length > 0 ? (
              <DataTable
                caption={TEXT.DNC}
                heads={[TEXT.PHONE, TEXT.REASON, TEXT.DATE]}
                rows={page.dnc.map(entry => ({
                  key: entry.phone,
                  cells: [
                    <span key="phone" dir="ltr">
                      {entry.phone}
                    </span>,
                    entry.reason,
                    formatDate(entry.createdAt),
                  ],
                }))}
              />
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}
