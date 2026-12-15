'use client';

import { useInboxChannelsQuery, useSaveInboxChannelMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

export function useInboxSettings() {
  const session = useSession();
  const channels = useInboxChannelsQuery(session.isManager);
  const save = useSaveInboxChannelMutation();
  const users = useUserOptions();
  return {
    channels: channels.data ?? [],
    isLoading: channels.isPending,
    hasError: channels.isError,
    canEdit: session.isManager,
    users,
    save: mutationState(save),
    origin: typeof window === 'undefined' ? '' : window.location.origin,
  };
}
