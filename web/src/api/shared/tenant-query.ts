import {
  useQuery,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';

import { useProfileQuery } from '../auth/auth.api';

/**
 * Every tenant query key starts with the session tenant, so data of one
 * tenant is never served from cache to another (panel-security.mdc).
 */
export const useTenantQuery = <T>(
  key: QueryKey,
  fetcher: () => Promise<T>,
  options: { refetchInterval?: number; isEnabled?: boolean } = {}
) => {
  const profile = useProfileQuery();
  const tenantId = profile.data?.tenantId ?? null;
  return useQuery({
    queryKey: ['tenant', tenantId, ...key],
    queryFn: fetcher,
    enabled: Boolean(tenantId) && options.isEnabled !== false,
    refetchInterval: options.refetchInterval,
  });
};

/** Refetches every cached query of the given areas after a change. */
export const invalidateAreas = (client: QueryClient, areas: string[]) =>
  client.invalidateQueries({
    predicate: query =>
      query.queryKey[0] === 'tenant' &&
      areas.includes(String(query.queryKey[2])),
  });
