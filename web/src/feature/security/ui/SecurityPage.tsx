'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SECURITY_TEXT as TEXT } from '../constants/security-text';
import { useAccountSecurity } from '../hooks/useAccountSecurity';
import { useSecuritySettings } from '../hooks/useSecuritySettings';

import { PasswordPanel } from './PasswordPanel';
import { SecurityLogPanel } from './SecurityLogPanel';
import { SecurityPolicyPanel } from './SecurityPolicyPanel';
import { SessionsPanel } from './SessionsPanel';
import { TwoFactorPanel } from './TwoFactorPanel';

/** Password, devices, two-step sign-in, security log and keep-time policy (12.08–12.11). */
export function SecurityPage() {
  const state = useSecuritySettings();
  const account = useAccountSecurity();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      <PasswordPanel password={account.password} />
      <TwoFactorPanel state={state} />
      <SessionsPanel sessions={account.sessions} revoke={account.revoke} />
      {state.policy ? (
        <SecurityPolicyPanel
          key={JSON.stringify(state.policy)}
          policy={state.policy}
          canEdit={state.isOwner}
          save={state.savePolicy}
        />
      ) : null}
      {account.isManager ? (
        <SecurityLogPanel
          log={account.log}
          page={account.logPage}
          onPage={account.setLogPage}
          userName={account.userName}
        />
      ) : null}
    </div>
  );
}
