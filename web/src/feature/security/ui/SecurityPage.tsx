'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SECURITY_TEXT as TEXT } from '../constants/security-text';
import { useSecuritySettings } from '../hooks/useSecuritySettings';

import { SecurityPolicyPanel } from './SecurityPolicyPanel';
import { TwoFactorPanel } from './TwoFactorPanel';

/** Two-step sign-in (12.09) and the keep-time policy (12.11). */
export function SecurityPage() {
  const state = useSecuritySettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      <TwoFactorPanel state={state} />
      {state.policy ? (
        <SecurityPolicyPanel
          key={JSON.stringify(state.policy)}
          policy={state.policy}
          canEdit={state.isOwner}
          save={state.savePolicy}
        />
      ) : null}
    </div>
  );
}
