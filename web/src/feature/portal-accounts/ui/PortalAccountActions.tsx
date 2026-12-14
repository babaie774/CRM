'use client';

import type { PortalAccount, PortalAccountAction } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';

import { PORTAL_ACCOUNTS_TEXT } from '../constants/portal-accounts-text';

interface PortalAccountActionsProps {
  account: PortalAccount;
  isBusy: boolean;
  onAct: (action: PortalAccountAction) => void;
  onSessions?: () => void;
}

export function PortalAccountActions({
  account,
  isBusy,
  onAct,
  onSessions,
}: PortalAccountActionsProps) {
  const name = account.contactName ?? account.phone;
  const button = (action: PortalAccountAction, label: string) => (
    <Button
      variant="ghost"
      isBusy={isBusy}
      aria-label={PORTAL_ACCOUNTS_TEXT.ACTION_LABEL(label, name)}
      onClick={() => onAct(action)}
    >
      {label}
    </Button>
  );
  return (
    <div className="flex flex-wrap justify-end gap-1">
      {account.status === 'invited'
        ? button('resend', PORTAL_ACCOUNTS_TEXT.RESEND)
        : null}
      {account.status === 'disabled'
        ? button('enable', PORTAL_ACCOUNTS_TEXT.ENABLE)
        : button('disable', PORTAL_ACCOUNTS_TEXT.DISABLE)}
      {account.status === 'active'
        ? button('revoke-sessions', PORTAL_ACCOUNTS_TEXT.REVOKE)
        : null}
      {onSessions && account.status === 'active' ? (
        <Button
          variant="ghost"
          aria-label={PORTAL_ACCOUNTS_TEXT.SESSIONS_TITLE(name)}
          onClick={onSessions}
        >
          {PORTAL_ACCOUNTS_TEXT.SESSIONS}
        </Button>
      ) : null}
    </div>
  );
}
