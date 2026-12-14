'use client';

import { useDncQuery, useHandoverMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useCallBankTeam() {
  const dnc = useDncQuery();
  return {
    users: useUserOptions(),
    dnc: dnc.data ?? [],
    isLoading: dnc.isPending,
    hasError: dnc.isError,
    handover: mutationState(useHandoverMutation()),
  };
}
