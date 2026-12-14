'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  PORTAL_ACCOUNTS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/portal-accounts-text';
import { useContactPortalAccount } from '../hooks/usePortalAccounts';

import { InviteLinkNote } from './InviteLinkNote';
import { PortalAccountActions } from './PortalAccountActions';

export function ContactPortalPanel({ contactId }: { contactId: string }) {
  const state = useContactPortalAccount(contactId);
  const account = state.account;

  return (
    <Panel title={PORTAL_ACCOUNTS_TEXT.PANEL_TITLE}>
      {state.inviteUrl ? (
        <InviteLinkNote url={state.inviteUrl} onDone={state.clearInviteUrl} />
      ) : null}
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? (
        <ErrorNote text={PORTAL_ACCOUNTS_TEXT.LOAD_ERROR} />
      ) : null}
      {!state.isLoading && !state.hasError && !account ? (
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-muted">{PORTAL_ACCOUNTS_TEXT.NO_ACCOUNT}</p>
          <p className="text-xs text-muted">
            {PORTAL_ACCOUNTS_TEXT.PANEL_HINT}
          </p>
          <div>
            <Button
              variant="secondary"
              isBusy={state.isInviting}
              onClick={() => state.invite(contactId)}
            >
              {PORTAL_ACCOUNTS_TEXT.INVITE}
            </Button>
          </div>
        </div>
      ) : null}
      {account ? (
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Chip
              label={STATUS_LABELS[account.status]}
              tone={STATUS_TONES[account.status]}
            />
            <span className="text-xs text-muted">
              {account.status === 'invited' && account.inviteExpiresAt
                ? `${PORTAL_ACCOUNTS_TEXT.INVITE_EXPIRES} ${formatDateTime(account.inviteExpiresAt)}`
                : `${PORTAL_ACCOUNTS_TEXT.LAST_LOGIN}: ${
                    account.lastLoginAt
                      ? formatDateTime(account.lastLoginAt)
                      : PORTAL_ACCOUNTS_TEXT.NEVER
                  }`}
            </span>
          </div>
          <PortalAccountActions
            account={account}
            isBusy={state.actingId === account.id}
            onAct={kind => state.act(account.id, kind)}
          />
        </div>
      ) : null}
      {state.inviteError ? <ErrorNote text={state.inviteError} /> : null}
      {state.actionError ? <ErrorNote text={state.actionError} /> : null}
    </Panel>
  );
}
