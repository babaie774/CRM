'use client';

import { useState } from 'react';

import {
  useChangePasswordMutation,
  useRevokeSessionMutation,
  useSecurityEventsQuery,
  useSessionsQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

/** My password and devices (12.10), and the organization's security log (12.08). */
export function useAccountSecurity() {
  const session = useSession();
  const sessions = useSessionsQuery();
  const [logPage, setLogPage] = useState(1);
  const log = useSecurityEventsQuery(logPage, session.isManager);
  const users = useUserOptions();
  return {
    isManager: session.isManager,
    sessions: sessions.data ?? [],
    password: mutationState(useChangePasswordMutation()),
    revoke: mutationState(useRevokeSessionMutation()),
    log: log.data,
    logPage,
    setLogPage,
    userName: (id: string | null) =>
      users.find(user => user.value === id)?.label ?? null,
  };
}
