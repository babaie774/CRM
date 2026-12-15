import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';

import { useProfileQuery } from '../auth/auth.api';

const VENDOR_AREA = 'vendor';

/**
 * Platform staff have no tenant: their cache key starts with 'platform'
 * and the staff id, so nothing of a tenant session is reused.
 */
export const usePlatformQuery = <T>(
  key: QueryKey,
  fetcher: () => Promise<T>
) => {
  const profile = useProfileQuery();
  const isStaff = Boolean(profile.data?.isPlatformStaff);
  return useQuery({
    queryKey: ['platform', profile.data?.userId ?? null, VENDOR_AREA, ...key],
    queryFn: fetcher,
    enabled: isStaff,
  });
};

export const usePlatformMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () =>
      client.invalidateQueries({
        predicate: query => query.queryKey[0] === 'platform',
      }),
  });
};
