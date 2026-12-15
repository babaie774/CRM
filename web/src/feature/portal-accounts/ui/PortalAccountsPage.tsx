'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { PortalAccount, PortalAccountStatus } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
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
  PORTAL_ACCOUNTS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/portal-accounts-text';
import { usePortalAccounts } from '../hooks/usePortalAccounts';

import { InviteLinkNote } from './InviteLinkNote';
import { PortalAccountActions } from './PortalAccountActions';
import { PortalSessionsList } from './PortalSessionsList';

const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';
const STATUSES = Object.keys(STATUS_LABELS) as PortalAccountStatus[];

export function PortalAccountsPage() {
  const accounts = usePortalAccounts();
  const [sessionsOf, setSessionsOf] = useState<PortalAccount | null>(null);
  const items = accounts.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={PORTAL_ACCOUNTS_TEXT.TITLE} />
      <p className="text-sm text-muted">{PORTAL_ACCOUNTS_TEXT.HINT}</p>
      <div
        role="group"
        aria-label={PORTAL_ACCOUNTS_TEXT.FILTER}
        className="flex flex-wrap gap-2"
      >
        {[undefined, ...STATUSES].map(status => (
          <Button
            key={status ?? 'all'}
            variant={accounts.status === status ? 'primary' : 'secondary'}
            aria-pressed={accounts.status === status}
            onClick={() => accounts.setStatus(status)}
          >
            {status ? STATUS_LABELS[status] : PORTAL_ACCOUNTS_TEXT.ALL}
          </Button>
        ))}
      </div>
      {accounts.inviteUrl ? (
        <InviteLinkNote
          url={accounts.inviteUrl}
          onDone={accounts.clearInviteUrl}
        />
      ) : null}
      {accounts.actionError ? <ErrorNote text={accounts.actionError} /> : null}
      <section
        aria-label={PORTAL_ACCOUNTS_TEXT.TITLE}
        className="rounded-lg border border-line bg-surface"
      >
        {accounts.isLoading ? <LoadingRows /> : null}
        {accounts.hasError ? (
          <ErrorNote text={PORTAL_ACCOUNTS_TEXT.LOAD_ERROR} />
        ) : null}
        {!accounts.isLoading && !accounts.hasError && items.length === 0 ? (
          <EmptyState text={PORTAL_ACCOUNTS_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className={HEAD_CLASS}>
                    {PORTAL_ACCOUNTS_TEXT.CONTACT}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {PORTAL_ACCOUNTS_TEXT.STATUS}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {PORTAL_ACCOUNTS_TEXT.LAST_LOGIN}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    <span className="sr-only">
                      {PORTAL_ACCOUNTS_TEXT.SESSIONS}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map(account => (
                  <tr key={account.id}>
                    <td className="px-4 py-2">
                      <Link
                        href={`/contacts/${account.contactId}`}
                        className="inline-flex min-h-6 items-center font-bold hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        {account.contactName ?? account.phone}
                      </Link>
                      <p className="text-xs text-muted" dir="ltr">
                        {account.phone}
                      </p>
                    </td>
                    <td className="px-4 py-2">
                      <Chip
                        label={STATUS_LABELS[account.status]}
                        tone={STATUS_TONES[account.status]}
                      />
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {account.lastLoginAt
                        ? formatDateTime(account.lastLoginAt)
                        : PORTAL_ACCOUNTS_TEXT.NEVER}
                    </td>
                    <td className="px-4 py-2">
                      <PortalAccountActions
                        account={account}
                        isBusy={accounts.actingId === account.id}
                        onAct={kind => accounts.act(account.id, kind)}
                        onSessions={() => setSessionsOf(account)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {accounts.result ? (
          <Pagination
            page={accounts.page}
            limit={accounts.result.limit}
            total={accounts.result.total}
            onChange={accounts.setPage}
          />
        ) : null}
      </section>
      <Modal
        title={PORTAL_ACCOUNTS_TEXT.SESSIONS_TITLE(
          sessionsOf?.contactName ?? sessionsOf?.phone ?? ''
        )}
        isOpen={sessionsOf !== null}
        onClose={() => setSessionsOf(null)}
      >
        {sessionsOf ? <PortalSessionsList accountId={sessionsOf.id} /> : null}
      </Modal>
    </div>
  );
}
